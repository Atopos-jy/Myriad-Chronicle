"""角色决策编排：组装上下文 ➡ 调 Agent ➡ 解析 ➡ 写回状态

Agno 的 run() 是同步阻塞调用，直接 await 会堵死事件循环，
因此用 asyncio.to_thread 丢到线程池（与 chat_service 处理同步流的思路一致）。
"""

import asyncio
import json
import re
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.agents.context.character_context import (
    MAX_MEMORIES,
    build_character_context,
)
from app.agents.members.character_agent import build_character_agent
from app.api.schemas.agent import CharacterActionOut
from app.models.character import Character, CharacterEmotionState, CharacterRuntimeState
from app.models.memory import CharacterMemory
from app.models.place import Place
from app.models.world import World
from app.services.world_check_service import check_event


class CharacterActError(RuntimeError):
    """角色决策失败：模型不可用或输出不可解析，由路由映射成 502。"""


class CharacterActionRejected(CharacterActError):
    """提议的行动或写回不符合业务约束。"""


# Agent 本身无状态，进程内复用一个实例即可
_agent: Any | None = None


def get_character_agent() -> Any:
    """懒加载单例，避免每次请求都重建模型连接。"""
    global _agent
    if _agent is None:
        _agent = build_character_agent()
    return _agent


def retrieve_memories(
    session: Session, character_id, limit: int = MAX_MEMORIES
) -> list[CharacterMemory]:
    """检索角色记忆：重要度优先，其次时间倒序。

    与 memory 路由的排序口径保持一致，接入向量库后只改这一个函数，
    上层的 Context Builder 和接口契约都不用动。
    """
    stmt = (
        select(CharacterMemory)
        .where(CharacterMemory.character_id == character_id)
        .order_by(CharacterMemory.importance.desc(), CharacterMemory.created_at.desc())
        .limit(limit)
    )
    return list(session.scalars(stmt).all())


def _extract_json(text: str) -> dict:
    """从模型输出里抠出 JSON。

    即使 instruction 要求只输出 JSON，模型仍可能包上 ```json 围栏或加前言，
    这里做兜底：先去围栏直接解析，失败再抓最外层花括号。
    """
    cleaned = text.strip()
    fenced = re.search(r"```(?:json)?\s*(.*?)```", cleaned, re.S)
    if fenced:
        cleaned = fenced.group(1).strip()

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        pass

    # 贪婪匹配：从第一个 { 到最后一个 }，这样嵌套结构才不会被截断
    match = re.search(r"\{.*\}", cleaned, re.S)
    if not match:
        raise CharacterActError(f"模型输出里没有 JSON：{text[:200]}")
    try:
        return json.loads(match.group(0))
    except json.JSONDecodeError as exc:
        raise CharacterActError(f"模型输出不是合法 JSON：{text[:200]}") from exc


def _apply_result(session: Session, character: Character, result: CharacterActionOut, source_event: UUID | None = None) -> dict:
    """把决策结果写回数据库。

    权限边界：只动当前角色自己的子表（协作流程 §7.3 的要求）。
    """
    applied = {"emotion": False, "goals": 0, "memories": 0, "runtime": False}

    if result.emotion is not None:
        state = character.emotion_state
        if state is None:
            state = CharacterEmotionState(character_id=character.id)
            # 走关系而非只挂外键：cascade 会负责 add，同一请求内
            # 再读 character.emotion_state 也能拿到新建的这行
            character.emotion_state = state
        state.primary_emotion = result.emotion.primary_emotion
        state.intensity = result.emotion.intensity
        state.cause = result.emotion.cause
        state.duration = result.emotion.duration
        applied["emotion"] = True

    # 目标按 description 精确匹配已有目标
    for update in result.goal_updates:
        target = next(
            (g for g in character.goals if g.description == update.description), None
        )
        if target is None:
            continue
        if update.progress is not None:
            target.progress = max(0, min(100, update.progress))
        if update.status:
            target.status = update.status
        applied["goals"] += 1

    for write in result.memory_writes:
        session.add(
            CharacterMemory(
                character_id=character.id,
                memory_type=write.memory_type,
                content=write.content,
                importance=write.importance,
                emotion_tag=list(write.emotion_tag),
                source_event=source_event,
            )
        )
        applied["memories"] += 1

    change = result.runtime_change
    # 先判断「真有变化」再建行：模型经常返回 {"health_delta": 0, "location": null}，
    # 若只看 change is not None 就会凭空插一行 health=100 的空记录。
    if change is not None and (change.health_delta or change.location):
        runtime = character.runtime_state
        if runtime is None:
            runtime = CharacterRuntimeState(character_id=character.id)
            character.runtime_state = runtime
        if change.health_delta:
            # 新建对象刚构造时 health 还是 None，列默认值要到 INSERT 才生效
            base = runtime.health if runtime.health is not None else 100
            runtime.health = max(0, min(100, base + change.health_delta))
        if change.location:
            runtime.location = change.location
        applied["runtime"] = True

    return applied


def validate_character_changes(session: Session, character: Character, world: World, result: CharacterActionOut) -> None:
    if not result.action.strip():
        raise CharacterActionRejected("角色行动不能为空")
    if result.violated_rules:
        raise CharacterActionRejected("角色行动触及行为底线，未写入世界")
    if any(memory.memory_type not in {"short_term", "long_term"} for memory in result.memory_writes):
        raise CharacterActionRejected("人物 Agent 只能写入短期或长期记忆")
    change = result.runtime_change
    if change is None:
        return
    state = character.runtime_state
    health = state.health if state is not None and state.health is not None else 100
    if not 0 <= health + change.health_delta <= 100:
        raise CharacterActionRejected("角色生命值变化超出 0–100")
    if change.location is None:
        return
    location = change.location.strip()
    if not location:
        raise CharacterActionRejected("角色目的地不能为空")
    if (state is not None and location == state.location) or location in (world.setting.get("geography") or []):
        change.location = location
        return
    place_id = session.scalar(select(Place.id).where(Place.world_id == world.id, Place.name == location).limit(1))
    if place_id is None:
        raise CharacterActionRejected("角色目的地未在此界登记")
    change.location = location


async def run_character_action(
    session: Session,
    character: Character,
    world: World,
    event: str,
    *,
    source_event: UUID | None = None,
) -> CharacterActionOut:
    """执行一次角色决策；只 flush，事务提交由行动或章节请求统一负责。"""
    memories = retrieve_memories(session, character.id)
    prompt = build_character_context(
        character,
        memories,
        world_name=world.name,
        world_setting=world.setting,
        world_rules=world.rules,
        event=event,
    )

    # 同步调用放线程池，别堵事件循环
    try:
        response = await asyncio.to_thread(get_character_agent().run, prompt)
    except Exception as exc:  # 上游网关超时 / 鉴权 / 限流等
        raise CharacterActError(f"调用模型失败：{exc}") from exc

    content = getattr(response, "content", None)
    if not isinstance(content, str) or not content.strip():
        raise CharacterActError("角色 Agent 没有返回文本内容")

    data = _extract_json(content)
    if not isinstance(data, dict):
        raise CharacterActError("模型输出的 JSON 不是对象")
    if not data.get("action"):
        raise CharacterActError("模型输出缺少 action 字段")

    try:
        result = CharacterActionOut(
            character_id=character.id,
            character_name=character.name,
            action=data["action"],
            dialogue=data.get("dialogue") or "",
            reasoning=data.get("reasoning") or "",
            emotion=data.get("emotion") or None,
            goal_updates=data.get("goal_updates") or [],
            memory_writes=data.get("memory_writes") or [],
            runtime_change=data.get("runtime_change") or None,
            violated_rules=data.get("violated_rules") or [],
        )
    except Exception as exc:  # Pydantic 校验失败：字段类型不符等
        raise CharacterActError(f"模型输出字段不合法：{exc}") from exc

    validate_character_changes(session, character, world, result)
    proposal = result.model_dump(mode="json", exclude={"reasoning", "applied"})
    await check_event(
        session, world,
        f"开场事实：{event}\n拟提交的人物行动及状态变化：{json.dumps(proposal, ensure_ascii=False)}",
        [character],
    )
    result.applied = _apply_result(session, character, result, source_event)
    session.flush()
    return result
