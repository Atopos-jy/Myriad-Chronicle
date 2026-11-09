"""角色行动路由：把一次事件交给 character_agent 决策，并把结果写回角色状态。

与其他角色接口一样要求登录，且角色所属世界必须归当前用户所有。
"""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user, get_owned_world
from app.api.response import ApiResponse, ok
from app.api.schemas.agent import CharacterActRequest, CharacterActionOut
from app.models.character import Character
from app.models.user import User
from app.services.character_act_service import CharacterActError, CharacterActionRejected
from app.services.execution_lock import WorldExecutionBusy, acquire_world_execution
from app.services.story_service import StoryStateError, record_character_action
from app.services.world_check_service import EventRejected, WorldCheckUnavailable
from app.storage.pg import get_session

router = APIRouter(tags=["agent"])

# 上下文要读七模块，一次性预加载，避免 build_character_context 里逐条懒加载
_EAGER = (
    selectinload(Character.identity),
    selectinload(Character.personality),
    selectinload(Character.behavior_rules),
    selectinload(Character.emotion_state),
    selectinload(Character.goals),
    selectinload(Character.runtime_state),
)


@router.post("/characters/{character_id}/act", response_model=ApiResponse[CharacterActionOut])
async def act(
    character_id: UUID,
    payload: CharacterActRequest,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[CharacterActionOut]:
    """让角色针对一个事件自主决策。

    会真实调用 LLM（数秒级），并在同一个事务里写回情绪 / 目标 / 记忆 / 运行时状态。
    """
    character = session.get(Character, character_id, options=_EAGER)
    if character is None:
        raise HTTPException(status_code=404, detail="角色不存在")
    # 越权与不存在同样返回 404，避免泄露他人世界的存在性
    world = get_owned_world(character.world_id, user, session)

    try:
        acquire_world_execution(session, world.id)
        session.refresh(world)
        # 授权查询发生在取锁前；取锁后重新读取聚合，避免使用过期的角色状态。
        character = session.scalar(
            select(Character).where(Character.id == character_id)
            .options(*_EAGER).execution_options(populate_existing=True)
        )
        if character is None:
            raise HTTPException(status_code=404, detail="角色不存在")
        result = await record_character_action(session, world, character, payload.event.strip(), payload.request_id)
        session.commit()
        return ok(result)
    except (WorldExecutionBusy, StoryStateError, EventRejected, CharacterActionRejected) as exc:
        session.rollback()
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except WorldCheckUnavailable as exc:
        session.rollback()
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except CharacterActError as exc:
        # 模型侧问题（不可用 / 输出不可解析），回滚避免半截写入
        session.rollback()
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except Exception:
        session.rollback()
        raise
