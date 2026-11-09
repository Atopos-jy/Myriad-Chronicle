"""剧情路由：章节创建、推进、用户选择。

所有接口要求登录，且章节所属世界必须归当前用户所有。
"""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, tuple_
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_owned_world
from app.api.response import ApiResponse, ok
from app.api.schemas.story import (
    AdvanceRequest,
    AdvanceResult,
    ChapterCreate,
    ChapterOut,
    ChooseRequest,
    ChooseResult,
    EventOut,
    NovelOut,
    WorldStepRequest,
)
from app.api.schemas.world_check import EventCheckResult, WorldCheckRequest
from app.models.character import Character
from app.models.story import Chapter, ChapterNovel, StoryEvent
from app.models.user import User
from app.models.world import World
from app.services.character_act_service import CharacterActError, CharacterActionRejected
from app.services.execution_lock import WorldExecutionBusy, acquire_world_execution
from app.services.story_service import StoryStateError, advance, ensure_world_turn, next_chapter_index, submit_choice
from app.services.world_check_service import (
    EventRejected,
    WorldCheckUnavailable,
    check_event,
)
from app.services.writing_service import WritingError, compile_novel
from app.storage.pg import get_session

router = APIRouter(tags=["story"])

#: 审计类事件：请求被规则拦下、并未真正发生，不能混进事实流。
AUDIT_EVENT_TYPES = ("rejected",)


def _get_chapter(
    session: Session, chapter_id: UUID, user: User
) -> tuple[Chapter, World]:
    """取章节并校验归属（越权与不存在都 404）。"""
    chapter = session.get(Chapter, chapter_id)
    if chapter is None:
        raise HTTPException(status_code=404, detail="章节不存在")
    world = get_owned_world(chapter.world_id, user, session)
    return chapter, world


@router.get("/chapters/{chapter_id}/novel", response_model=ApiResponse[NovelOut])
def read_novel(
    chapter_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[NovelOut | None]:
    _get_chapter(session, chapter_id, user)
    novel = session.get(ChapterNovel, chapter_id)
    return ok(NovelOut.model_validate(novel.content) if novel is not None else None)


@router.post("/chapters/{chapter_id}/novel", response_model=ApiResponse[NovelOut])
async def write_novel(
    chapter_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[NovelOut]:
    chapter, world = _get_chapter(session, chapter_id, user)
    try:
        acquire_world_execution(session, world.id)
        session.refresh(chapter)
        style = world.setting.get("narrative_tone")
        novel = await compile_novel(session, chapter, style if isinstance(style, str) else "")
        session.commit()
        return ok(novel)
    except (WorldExecutionBusy, StoryStateError) as exc:
        session.rollback()
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except WritingError as exc:
        session.rollback()
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except Exception:
        session.rollback()
        raise


@router.get("/worlds/{world_id}/events", response_model=ApiResponse[list[EventOut]])
def list_events(
    world_id: UUID,
    event_type: str | None = Query(
        None, alias="type", description="事件类型：story / character / world / user_choice / rejected"
    ),
    chapter_id: UUID | None = Query(None, description="只看某一章的事件"),
    include_audit: bool = Query(False, description="是否包含被拒事件的审计记录"),
    limit: int = Query(100, ge=1, le=500),
    before: UUID | None = Query(None, description="上一页最后一个事件的 ID"),
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[list[EventOut]]:
    """某世界已提交的事实事件，按保存时间倒序。

    默认排除审计类型：那些请求被规则拒绝、并没有真正发生，不能当作世界事实
    展示（见 story.spec.md 的审计约定）。需要追溯时显式传 `include_audit=true`。
    """
    get_owned_world(world_id, user, session)

    stmt = select(StoryEvent).where(StoryEvent.world_id == world_id)
    if event_type is not None:
        stmt = stmt.where(StoryEvent.type == event_type)
    elif not include_audit:
        stmt = stmt.where(StoryEvent.type.not_in(AUDIT_EVENT_TYPES))
    if chapter_id is not None:
        stmt = stmt.where(StoryEvent.chapter_id == chapter_id)

    if before is not None:
        anchor = session.scalar(stmt.where(StoryEvent.id == before))
        if anchor is None:
            raise HTTPException(status_code=404, detail="找不到历史记录分页位置")
        stmt = stmt.where(tuple_(StoryEvent.created_at, StoryEvent.id) < tuple_(anchor.created_at, anchor.id))
    stmt = stmt.order_by(StoryEvent.created_at.desc(), StoryEvent.id.desc()).limit(limit)
    return ok([EventOut.model_validate(e) for e in session.scalars(stmt).all()])


@router.get("/worlds/{world_id}/chapters", response_model=ApiResponse[list[ChapterOut]])
def list_chapters(
    world_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[list[ChapterOut]]:
    """某世界的章节列表，按序号升序。"""
    get_owned_world(world_id, user, session)
    stmt = (
        select(Chapter)
        .where(Chapter.world_id == world_id)
        .order_by(Chapter.chapter_index.asc())
    )
    return ok([ChapterOut.model_validate(c) for c in session.scalars(stmt).all()])


@router.post("/worlds/{world_id}/chapters", response_model=ApiResponse[ChapterOut], status_code=201)
def create_chapter(
    world_id: UUID,
    payload: ChapterCreate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[ChapterOut]:
    """创建章节，初始状态为 IDLE。"""
    world = get_owned_world(world_id, user, session)
    try:
        acquire_world_execution(session, world.id)
    except WorldExecutionBusy as exc:
        session.rollback()
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    next_index = next_chapter_index(session, world.id)
    if "chapter_index" in payload.model_fields_set and payload.chapter_index != next_index:
        raise HTTPException(status_code=409, detail=f"新章节序号应为 {next_index}")
    chapter = Chapter(
        world_id=world.id,
        chapter_index=next_index,
        title=payload.title,
        state="IDLE",
        context={},
    )
    session.add(chapter)
    session.commit()
    session.refresh(chapter)
    return ok(ChapterOut.model_validate(chapter), code=201)


@router.post("/worlds/{world_id}/check", response_model=ApiResponse[EventCheckResult])
async def check_world_event(
    world_id: UUID,
    payload: WorldCheckRequest,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[EventCheckResult]:
    """独立预校验：只判断事件能否成立，不推进章节、不创建事件。

    三种结论：通过 200 + allowed=true；违反规则 200 + allowed=false；
    校验器拿不出结论 503 —— 最后一种不是业务结论，调用方应重试而不是继续。
    """
    world = get_owned_world(world_id, user, session)

    stmt = select(Character).where(
        Character.world_id == world.id, Character.status == "active"
    )
    if payload.participants:
        stmt = stmt.where(Character.id.in_(payload.participants))
    characters = list(session.scalars(stmt).all())
    if payload.participants and len(characters) < len(set(payload.participants)):
        raise HTTPException(
            status_code=404, detail="部分参与角色不存在、不属于该世界或非活跃状态"
        )

    try:
        return ok(await check_event(session, world, payload.event, characters))
    except EventRejected as exc:
        # 审计记录已由独立 Session 提交，这里只回滚本请求内的其余变更
        session.rollback()
        return ok(exc.result)
    except WorldCheckUnavailable as exc:
        session.rollback()
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.post("/worlds/{world_id}/step", response_model=ApiResponse[ChapterOut])
async def step_world(
    world_id: UUID,
    payload: WorldStepRequest,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[ChapterOut]:
    world = get_owned_world(world_id, user, session)
    try:
        acquire_world_execution(session, world.id)
        session.refresh(world)
        existing = session.get(Chapter, payload.request_id)
        if existing is not None:
            if existing.world_id != world.id or not existing.context.get("manual_step"):
                raise StoryStateError("请求标识已被使用")
            return ok(ChapterOut.model_validate(existing))

        ensure_world_turn(session, world.id)
        chapter = Chapter(
            id=payload.request_id, world_id=world.id, chapter_index=next_chapter_index(session, world.id),
            state="IDLE", title=payload.event[:32], context={},
        )
        session.add(chapter)
        session.flush()
        oracle = payload.kind == "oracle"
        event_text = f"所选人物收到神谕：「{payload.event}」" if oracle else payload.event
        await advance(session, chapter, world, AdvanceRequest(
            event=event_text, participants=payload.participants, require_choice=False,
        ), oracle=oracle)
        chapter.context = {**chapter.context, "manual_step": True}
        session.commit()
        return ok(ChapterOut.model_validate(chapter))
    except (WorldExecutionBusy, StoryStateError, CharacterActionRejected) as exc:
        session.rollback()
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except EventRejected as exc:
        session.rollback()
        raise HTTPException(status_code=409, detail=exc.result.reason or "事件不符合世界规则") from exc
    except WorldCheckUnavailable as exc:
        # 校验器故障不是业务拒绝：503 提示可重试，章节未创建、事实未写入
        session.rollback()
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except CharacterActError as exc:
        session.rollback()
        raise HTTPException(status_code=502, detail=f"角色决策失败：{exc}") from exc
    except Exception:
        session.rollback()
        raise


@router.post("/chapters/{chapter_id}/advance", response_model=ApiResponse[AdvanceResult])
async def advance_chapter(
    chapter_id: UUID,
    payload: AdvanceRequest,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[AdvanceResult]:
    """自动推进章节。

    会真实调用 LLM：参与角色每个一次决策，所以耗时随角色数线性增长。
    停在 USER_CHOICE 时返回候选项，等 /choose。
    """
    chapter, world = _get_chapter(session, chapter_id, user)

    try:
        acquire_world_execution(session, world.id)
        session.refresh(chapter)
        session.refresh(world)
        result = await advance(session, chapter, world, payload)
        session.commit()
        return ok(result)
    except WorldExecutionBusy as exc:
        session.rollback()
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except EventRejected as exc:
        session.rollback()
        detail = exc.result.reason or "事件不符合世界规则"
        if exc.result.violations:
            detail = f"{detail}（{'；'.join(exc.result.violations)}）"
        raise HTTPException(status_code=409, detail=detail) from exc
    except WorldCheckUnavailable as exc:
        # 没拿到校验结论：章节停在 IDLE，可重试；不能降级成放行
        session.rollback()
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (StoryStateError, CharacterActionRejected) as exc:
        session.rollback()
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except CharacterActError as exc:
        # 角色决策失败：回滚，避免留下半章数据
        session.rollback()
        raise HTTPException(status_code=502, detail=f"角色决策失败：{exc}") from exc
    except Exception:
        session.rollback()
        raise


@router.post("/chapters/{chapter_id}/choose", response_model=ApiResponse[ChooseResult])
def choose(
    chapter_id: UUID,
    payload: ChooseRequest,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[ChooseResult]:
    """提交用户选择，章节进入结算并结束。"""
    chapter, world = _get_chapter(session, chapter_id, user)
    try:
        acquire_world_execution(session, world.id)
        session.refresh(chapter)
        session.refresh(world)
        result = submit_choice(session, chapter, world, payload.option_id)
        session.commit()
        return ok(result)
    except WorldExecutionBusy as exc:
        session.rollback()
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except StoryStateError as exc:
        session.rollback()
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except Exception:
        session.rollback()
        raise
