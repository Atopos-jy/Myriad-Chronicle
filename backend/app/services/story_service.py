"""剧情状态机：一章从 IDLE 走到 CHAPTER_END。

迁移表面向《剧情状态机设计文档》§4.1：

    IDLE → EVENT_TRIGGER → CHARACTER_INTERACTION
                             ├→ USER_CHOICE → STORY_RESOLUTION
                             └→ STORY_RESOLUTION
    STORY_RESOLUTION → CHAPTER_END
    CHAPTER_END → IDLE（下一章是新章节，不是状态迁移）

守卫（文档 §4.2）本阶段落地为可执行的部分：
- 迁移合法性：用 ALLOWED 表硬拦截，非法迁移直接拒绝；
- 角色守卫：参与角色必须存在且为 active；
- 选择守卫：提交的选项必须属于当前候选项。

世界规则守卫在 IDLE 迁移前执行；时间线守卫待统一时间结构后接入。
"""

import uuid
from enum import Enum

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.api.schemas.agent import CharacterActionOut
from app.api.schemas.story import (
    AdvanceRequest,
    AdvanceResult,
    ChapterOut,
    CharacterReactionOut,
    ChooseResult,
    EventOut,
    StoryOption,
)
from app.models.character import Character
from app.models.relationship import CharacterRelationship
from app.models.story import Chapter, StoryEvent, WorldSnapshot
from app.models.world import World
from app.services.character_act_service import run_character_action
from app.services.world_check_service import check_event


class ChapterState(str, Enum):
    """章节六状态，取值与数据库 chapters.state 一致。"""

    IDLE = "IDLE"
    EVENT_TRIGGER = "EVENT_TRIGGER"
    CHARACTER_INTERACTION = "CHARACTER_INTERACTION"
    USER_CHOICE = "USER_CHOICE"
    STORY_RESOLUTION = "STORY_RESOLUTION"
    CHAPTER_END = "CHAPTER_END"


# 允许的迁移：唯一真源，别在别处再写一套判断
ALLOWED: dict[ChapterState, set[ChapterState]] = {
    ChapterState.IDLE: {ChapterState.EVENT_TRIGGER},
    ChapterState.EVENT_TRIGGER: {ChapterState.CHARACTER_INTERACTION},
    ChapterState.CHARACTER_INTERACTION: {
        ChapterState.USER_CHOICE,
        ChapterState.STORY_RESOLUTION,
    },
    ChapterState.USER_CHOICE: {ChapterState.STORY_RESOLUTION},
    ChapterState.STORY_RESOLUTION: {ChapterState.CHAPTER_END},
    ChapterState.CHAPTER_END: set(),
}

# 角色的决策要读全部状态子表，一次预加载避免逐条懒加载
_CHARACTER_EAGER = (
    selectinload(Character.identity),
    selectinload(Character.personality),
    selectinload(Character.behavior_rules),
    selectinload(Character.emotion_state),
    selectinload(Character.goals),
    selectinload(Character.runtime_state),
)


class StoryStateError(RuntimeError):
    """状态机拒绝执行：非法迁移、缺前置数据、选项不合法。由路由映射成 409。"""


def ensure_world_turn(session: Session, world_id: uuid.UUID, chapter: Chapter | None = None) -> None:
    """持有世界锁时检查：同一世界只推进一个章节，已落后的章节不能补写状态。"""
    stmt = select(Chapter.id).where(Chapter.world_id == world_id)
    if chapter is not None:
        stmt = stmt.where(Chapter.id != chapter.id)
    # 被更新章节越过的旧待选章不能补写，也不应卡住后续新章。
    latest_started = select(func.max(Chapter.chapter_index)).where(
        Chapter.world_id == world_id, Chapter.state != ChapterState.IDLE.value,
    ).scalar_subquery()
    unfinished = stmt.where(
        Chapter.state.not_in((ChapterState.IDLE.value, ChapterState.CHAPTER_END.value)),
        Chapter.chapter_index >= func.coalesce(latest_started, 0),
    )
    if (chapter is None or chapter.state == ChapterState.IDLE.value) and session.scalar(unfinished.limit(1)) is not None:
        raise StoryStateError("请先结算此界正在进行的章节")
    if chapter is not None and session.scalar(stmt.where(
        Chapter.chapter_index >= chapter.chapter_index, Chapter.state != ChapterState.IDLE.value,
    ).limit(1)) is not None:
        raise StoryStateError("已有同序号或更新的章节写入世界，不能再推进此章")


def next_chapter_index(session: Session, world_id: uuid.UUID) -> int:
    last = session.scalar(select(func.max(Chapter.chapter_index)).where(Chapter.world_id == world_id))
    return (last or 0) + 1


def _transition(chapter: Chapter, target: ChapterState) -> None:
    """校验并执行状态迁移。"""
    current = ChapterState(chapter.state)
    if target not in ALLOWED[current]:
        raise StoryStateError(
            f"章节当前处于 {current.value}，不能进入 {target.value}"
        )
    chapter.state = target.value


def _resolve_participants(
    session: Session, world_id: uuid.UUID, ids: list[uuid.UUID]
) -> list[Character]:
    """确定参与角色：显式指定优先，否则取世界上全部 active 角色。"""
    stmt = select(Character).where(
        Character.world_id == world_id, Character.status == "active"
    )
    if ids:
        stmt = stmt.where(Character.id.in_(ids))
    stmt = stmt.options(*_CHARACTER_EAGER).order_by(Character.created_at.asc())

    characters = list(session.scalars(stmt).all())
    if not characters:
        raise StoryStateError("没有可参与本章的角色，请先创建角色或检查传入的参与者")
    if ids and len(characters) < len(ids):
        raise StoryStateError("部分参与角色不存在、不属于该世界或非活跃状态")
    return characters


def _create_event(
    session: Session,
    chapter: Chapter,
    world: World,
    description: str | None,
    characters: list[Character],
    *,
    event_id: uuid.UUID | None = None,
    event_type: str = "story",
) -> StoryEvent:
    """创建本章的开场事件。"""
    text = (description or "").strip() or f"第 {chapter.chapter_index} 章开始"
    event = StoryEvent(
        id=event_id or uuid.uuid4(),
        world_id=world.id,
        chapter_id=chapter.id,
        type=event_type,
        trigger={"description": text},
        participants=[str(c.id) for c in characters],
        impact={},
        result={},
    )
    session.add(event)
    session.flush()
    session.refresh(event)
    return event


async def _run_characters(
    session: Session,
    world: World,
    characters: list[Character],
    event_text: str,
    event_id: uuid.UUID,
) -> list[CharacterReactionOut]:
    """让每个参与角色依次对事件做出决策。

    串行而非并发：同一个 Session 不能并发使用，各角色写入共享章节事务。
    代价是 N 个角色就是 N 次模型调用，本章阶段可接受。
    """
    reactions: list[CharacterReactionOut] = []
    for character in characters:
        result = await run_character_action(session, character, world, event_text, source_event=event_id)
        reactions.append(
            CharacterReactionOut(
                character_id=result.character_id,
                character_name=result.character_name,
                action=result.action,
                dialogue=result.dialogue,
                reasoning=result.reasoning,
            )
        )
    return reactions


def _build_options(reactions: list[CharacterReactionOut]) -> list[StoryOption]:
    """生成用户可选项。

    规则版：以一个角色的行动作为「介入」选项，另给观察与离开。
    接入 story_agent 后改为由模型生成，接口结构不变。
    """
    lead = reactions[0] if reactions else None
    # 行动描述可能很长，选项标签要压到一行内
    if lead:
        brief = lead.action if len(lead.action) <= 24 else f"{lead.action[:24]}…"
        intervene_label = f"介入——{brief}"
    else:
        intervene_label = "介入"

    return [
        StoryOption(id="A", label=intervene_label, action="intervene"),
        StoryOption(id="B", label="静观其变", action="observe"),
        StoryOption(id="C", label="离开现场", action="leave"),
    ]


def _apply_choice(
    session: Session, chapter: Chapter, world: World, option: StoryOption
) -> dict:
    """把用户选择的后果落到角色关系上。

    介入 → 参与角色之间信任 +5；离开 → -3；旁观不改。
    这是简化模型，正式版应由 story_agent 结合事件影响范围计算。
    """
    deltas = {"intervene": 5, "observe": 0, "leave": -3}
    delta = deltas.get(option.action, 0)
    effect: dict = {
        "action": option.action,
        "trust_delta": delta,
        "relationships_updated": 0,
    }
    if delta == 0:
        return effect

    ids = [uuid.UUID(str(x)) for x in chapter.context.get("participants", [])]
    if len(ids) < 2:
        return effect

    stmt = select(CharacterRelationship).where(
        CharacterRelationship.world_id == world.id,
        CharacterRelationship.from_character_id.in_(ids),
        CharacterRelationship.to_character_id.in_(ids),
    )
    for rel in session.scalars(stmt).all():
        rel.trust = max(-100, min(100, rel.trust + delta))
        effect["relationships_updated"] += 1
    return effect


def _close_chapter(
    session: Session, chapter: Chapter, world: World, closing_note: str
) -> None:
    """收尾：写章节总结 + 生成世界快照。"""
    chapter.summary = (
        f"第 {chapter.chapter_index} 章"
        f"·{chapter.title or '无题'}：{closing_note}"
    )

    characters = session.scalars(
        select(Character)
        .where(Character.world_id == world.id)
        .options(
            selectinload(Character.emotion_state),
            selectinload(Character.runtime_state),
        )
    ).all()
    events = session.scalars(
        select(StoryEvent).where(StoryEvent.chapter_id == chapter.id)
    ).all()

    snapshot = WorldSnapshot(
        world_id=world.id,
        chapter_id=chapter.id,
        world_state=dict(world.global_state),
        characters=[
            {
                "id": str(c.id),
                "name": c.name,
                "status": c.status,
                "emotion": (
                    {
                        "primary_emotion": c.emotion_state.primary_emotion,
                        "intensity": c.emotion_state.intensity,
                    }
                    if c.emotion_state
                    else None
                ),
                "runtime": (
                    {
                        "health": c.runtime_state.health,
                        "location": c.runtime_state.location,
                    }
                    if c.runtime_state
                    else None
                ),
            }
            for c in characters
        ],
        events=[
            {"id": str(e.id), "type": e.type, "trigger": dict(e.trigger)}
            for e in events
        ],
    )
    session.add(snapshot)
    # uuid 默认值在 flush 时才生成，不 flush 拿到的 id 是 None
    session.flush()
    chapter.context = {**chapter.context, "snapshot_id": str(snapshot.id)}


def _current_participants(
    session: Session,
    chapter: Chapter,
    world: World,
    requested: list[uuid.UUID],
) -> list[Character]:
    """取本次要参与的角：显式传入优先，其次用章节上下文中记录的。"""
    ids = requested or [
        uuid.UUID(str(x)) for x in chapter.context.get("participants", [])
    ]
    if chapter.state != ChapterState.IDLE.value:
        persisted = [uuid.UUID(str(x)) for x in chapter.context.get("participants", [])]
        if requested and set(requested) != set(persisted):
            raise StoryStateError("章节事件已创建，不能变更参与角色")
        ids = persisted
    return _resolve_participants(session, world.id, ids)


def _chapter_out(chapter: Chapter) -> ChapterOut:
    return ChapterOut.model_validate(chapter)


async def record_character_action(
    session: Session, world: World, character: Character, text: str, request_id: uuid.UUID | None,
) -> CharacterActionOut:
    """独立行动按单人章节结算，调用方持锁并统一提交。"""
    if request_id is not None:
        existing = session.get(StoryEvent, request_id)
        if existing is not None:
            if (existing.world_id != world.id or existing.type != "character"
                    or existing.participants != [str(character.id)]
                    or existing.trigger.get("description") != text
                    or "independent_action" not in existing.result):
                raise StoryStateError("请求标识已用于另一项操作")
            return CharacterActionOut.model_validate(existing.result["independent_action"])
    ensure_world_turn(session, world.id)
    if character.status != "active":
        raise StoryStateError("该角色当前不可行动")
    check = await check_event(session, world, text, [character])
    chapter = Chapter(world_id=world.id, chapter_index=next_chapter_index(session, world.id), title=text[:32], state="IDLE", context={})
    session.add(chapter)
    session.flush()
    event = _create_event(session, chapter, world, text, [character], event_id=request_id, event_type="character")
    _transition(chapter, ChapterState.EVENT_TRIGGER)
    result = await run_character_action(session, character, world, text, source_event=event.id)
    reaction = CharacterReactionOut.model_validate(result.model_dump())
    event.result = {
        "world_check": check.model_dump(mode="json"),
        "reactions": [reaction.model_dump(mode="json")],
        "independent_action": result.model_dump(mode="json"),
    }
    chapter.context = {"current_event_id": str(event.id), "reactions": event.result["reactions"]}
    _transition(chapter, ChapterState.CHARACTER_INTERACTION)
    _transition(chapter, ChapterState.STORY_RESOLUTION)
    _close_chapter(session, chapter, world, text)
    _transition(chapter, ChapterState.CHAPTER_END)
    return result


async def advance(
    session: Session, chapter: Chapter, world: World, payload: AdvanceRequest,
    *, oracle: bool = False,
) -> AdvanceResult:
    """自动推进章节，直到停在等待用户选择或章节结束。

    幂等入口：章节处在哪个状态，就从那里接着往下走。
    """
    if chapter.state not in {ChapterState.CHAPTER_END.value, ChapterState.USER_CHOICE.value}:
        ensure_world_turn(session, world.id, chapter)
    transitions: list[str] = []
    event_id = chapter.context.get("current_event_id")
    event = session.get(StoryEvent, uuid.UUID(str(event_id))) if event_id else None
    reactions = [
        CharacterReactionOut.model_validate(item)
        for item in chapter.context.get("reactions", [])
    ]

    # 成功后的重试只读取既有结果，不依赖参与角色此刻是否仍活跃。
    characters = (
        _current_participants(session, chapter, world, payload.participants)
        if chapter.state not in {ChapterState.USER_CHOICE.value, ChapterState.CHAPTER_END.value}
        else []
    )

    # ① IDLE → EVENT_TRIGGER
    if chapter.state == ChapterState.IDLE.value:
        # 闸门必须先于事件创建和状态迁移；拒绝或拿不到结论时章节仍停在 IDLE。
        # check_event 对校验器故障抛 WorldCheckUnavailable，不再交出 fallback 结论。
        gate_text = (payload.event or "").strip() or f"第 {chapter.chapter_index} 章开始"
        check = await check_event(session, world, gate_text, characters)
        event = _create_event(session, chapter, world, payload.event, characters)
        if oracle:
            event.type = "oracle"
        event.result = {"world_check": check.model_dump(mode="json")}
        chapter.context = {
            **chapter.context,
            "world_check": check.model_dump(mode="json"),
            "current_event_id": str(event.id),
            "event_text": payload.event or event.trigger.get("description", ""),
            "participants": [str(c.id) for c in characters],
        }
        _transition(chapter, ChapterState.EVENT_TRIGGER)
        transitions.append("IDLE→EVENT_TRIGGER")

    # ② EVENT_TRIGGER → CHARACTER_INTERACTION
    if chapter.state == ChapterState.EVENT_TRIGGER.value:
        event_text = chapter.context.get("event_text", "")
        event_id = chapter.context.get("current_event_id")
        event = session.get(StoryEvent, uuid.UUID(event_id)) if event_id else None
        if event is None or event.chapter_id != chapter.id or event.world_id != world.id:
            raise StoryStateError("找不到本章关联的开场事件")
        reactions = await _run_characters(session, world, characters, event_text, event.id)
        event.result = {
            **event.result,
            "reactions": [r.model_dump(mode="json") for r in reactions]
        }

        chapter.context = {
            **chapter.context,
            "reactions": [r.model_dump(mode="json") for r in reactions],
        }
        _transition(chapter, ChapterState.CHARACTER_INTERACTION)
        transitions.append("EVENT_TRIGGER→CHARACTER_INTERACTION")

    # ③ CHARACTER_INTERACTION → USER_CHOICE / STORY_RESOLUTION
    if chapter.state == ChapterState.CHARACTER_INTERACTION.value:
        if payload.require_choice:
            options = _build_options(reactions)
            chapter.context = {
                **chapter.context,
                "pending_options": [o.model_dump() for o in options],
            }
            _transition(chapter, ChapterState.USER_CHOICE)
            transitions.append("CHARACTER_INTERACTION→USER_CHOICE")
        else:
            _transition(chapter, ChapterState.STORY_RESOLUTION)
            transitions.append("CHARACTER_INTERACTION→STORY_RESOLUTION")

    # ④ STORY_RESOLUTION → CHAPTER_END（需要用户选择的路径会停在上一步）
    if chapter.state == ChapterState.STORY_RESOLUTION.value:
        _close_chapter(
            session,
            chapter,
            world,
            chapter.context.get("event_text") or "剧情自然收尾",
        )
        _transition(chapter, ChapterState.CHAPTER_END)
        transitions.append("STORY_RESOLUTION→CHAPTER_END")

    session.flush()
    session.refresh(chapter)

    pending = chapter.context.get("pending_options", [])
    return AdvanceResult(
        chapter=_chapter_out(chapter),
        event=EventOut.model_validate(event) if event is not None else None,
        reactions=reactions,
        options=[StoryOption(**o) for o in pending],
        awaiting_choice=chapter.state == ChapterState.USER_CHOICE.value,
        transitions=transitions,
    )


def submit_choice(
    session: Session, chapter: Chapter, world: World, option_id: str
) -> ChooseResult:
    """提交用户选择：USER_CHOICE → STORY_RESOLUTION → CHAPTER_END。"""
    previous = chapter.context.get("choice")
    if chapter.state == ChapterState.CHAPTER_END.value and previous and previous.get("id") == option_id:
        return ChooseResult(
            chapter=_chapter_out(chapter),
            choice=StoryOption.model_validate(previous),
            effect=chapter.context.get("effect", {}),
            transitions=[],
        )
    if chapter.state != ChapterState.USER_CHOICE.value:
        raise StoryStateError(
            f"章节当前处于 {chapter.state}，没有等待中的选择"
        )

    ensure_world_turn(session, world.id, chapter)
    pending = chapter.context.get("pending_options", [])
    raw = next((o for o in pending if str(o.get("id")) == option_id), None)
    if raw is None:
        allowed = "、".join(str(o.get("id")) for o in pending) or "（无）"
        raise StoryStateError(f"选项 {option_id} 不在当前候选中，可选：{allowed}")

    option = StoryOption(**raw)
    transitions = [
        "USER_CHOICE→STORY_RESOLUTION",
        "STORY_RESOLUTION→CHAPTER_END",
    ]

    _transition(chapter, ChapterState.STORY_RESOLUTION)
    effect = _apply_choice(session, chapter, world, option)
    chapter.context = {
        **chapter.context,
        "choice": option.model_dump(),
        "effect": effect,
    }

    _close_chapter(session, chapter, world, option.label)
    _transition(chapter, ChapterState.CHAPTER_END)

    session.flush()
    session.refresh(chapter)

    return ChooseResult(
        chapter=_chapter_out(chapter),
        choice=option,
        effect=effect,
        transitions=transitions,
    )
