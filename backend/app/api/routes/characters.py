"""角色路由：世界下角色的增删改查，含七模块状态子表。

所有接口要求登录；角色所属世界的归属决定可见性。
"""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user, get_owned_world
from app.api.response import ApiResponse, ok
from app.api.schemas.character import (
    BehaviorRulesIn,
    CharacterCreate,
    CharacterOut,
    CharacterUpdate,
    EmotionIn,
    GoalIn,
    IdentityIn,
    PersonalityIn,
)
from app.api.schemas.memory import RuntimeStateOut
from app.models.character import (
    Character,
    CharacterBehaviorRules,
    CharacterEmotionState,
    CharacterGoal,
    CharacterIdentity,
    CharacterPersonality,
    CharacterRuntimeState,
)
from app.models.user import User
from app.services.execution_lock import lock_world_edit
from app.storage.pg import get_session

router = APIRouter(tags=["characters"])

# 列表与详情都要读子表，一次性预加载，避免逐角色 N+1
_EAGER = (
    selectinload(Character.identity),
    selectinload(Character.personality),
    selectinload(Character.behavior_rules),
    selectinload(Character.emotion_state),
    selectinload(Character.goals),
    selectinload(Character.runtime_state),
)


def _get_character(session: Session, character_id: UUID, user: User) -> Character:
    """取角色，并校验其所属世界属于当前用户。"""
    character = session.get(Character, character_id, options=_EAGER)
    if character is None:
        raise HTTPException(status_code=404, detail="角色不存在")
    # 越权与不存在同样返回 404
    get_owned_world(character.world_id, user, session)
    return character


def _opt(model_cls, obj):  # noqa: ANN001, ANN202
    """子表对象 → Pydantic 模型；子表缺失时返回 None。"""
    if obj is None:
        return None
    return model_cls.model_validate(obj, from_attributes=True)


def _to_out(character: Character) -> CharacterOut:
    """ORM 聚合根 → 角色详情（含七模块）。"""
    return CharacterOut(
        id=character.id,
        world_id=character.world_id,
        name=character.name,
        status=character.status,
        created_at=character.created_at,
        updated_at=character.updated_at,
        identity=_opt(IdentityIn, character.identity),
        personality=_opt(PersonalityIn, character.personality),
        behavior_rules=_opt(BehaviorRulesIn, character.behavior_rules),
        emotion_state=_opt(EmotionIn, character.emotion_state),
        goals=[GoalIn.model_validate(g, from_attributes=True) for g in character.goals],
        runtime_state=_opt(RuntimeStateOut, character.runtime_state),
    )


def _upsert_child(session: Session, model, character_id: UUID, data: dict) -> None:  # noqa: ANN001
    """写一对一子表：存在则覆盖字段，不存在则新建。"""
    obj = session.scalar(select(model).where(model.character_id == character_id))
    if obj is None:
        session.add(model(character_id=character_id, **data))
        return
    for field, value in data.items():
        setattr(obj, field, value)


@router.get("/worlds/{world_id}/characters", response_model=ApiResponse[list[CharacterOut]])
def list_characters(
    world_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[list[CharacterOut]]:
    """某世界下的全部角色。"""
    get_owned_world(world_id, user, session)
    stmt = (
        select(Character)
        .where(Character.world_id == world_id)
        .options(*_EAGER)
        .order_by(Character.created_at.asc())
    )
    return ok([_to_out(c) for c in session.scalars(stmt).all()])


@router.post("/worlds/{world_id}/characters", response_model=ApiResponse[CharacterOut], status_code=201)
def create_character(
    world_id: UUID,
    payload: CharacterCreate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[CharacterOut]:
    """创建角色：主表落库后 flush 取 id，再写各状态子表。"""
    get_owned_world(world_id, user, session)
    lock_world_edit(session, world_id)

    character = Character(name=payload.name, world_id=world_id, status=payload.status)
    session.add(character)
    session.flush()  # 需要 character.id 才能建子表外键

    if payload.identity is not None:
        session.add(
            CharacterIdentity(character_id=character.id, **payload.identity.model_dump())
        )
    if payload.personality is not None:
        session.add(
            CharacterPersonality(character_id=character.id, **payload.personality.model_dump())
        )
    if payload.behavior_rules is not None:
        session.add(
            CharacterBehaviorRules(
                character_id=character.id, **payload.behavior_rules.model_dump()
            )
        )
    if payload.emotion_state is not None:
        session.add(
            CharacterEmotionState(character_id=character.id, **payload.emotion_state.model_dump())
        )
    for goal in payload.goals:
        session.add(CharacterGoal(character_id=character.id, **goal.model_dump()))
    if payload.runtime_state is not None:
        session.add(
            CharacterRuntimeState(character_id=character.id, **payload.runtime_state.model_dump())
        )

    session.commit()
    session.refresh(character)
    return ok(_to_out(character), code=201)


@router.get("/characters/{character_id}", response_model=ApiResponse[CharacterOut])
def get_character(
    character_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[CharacterOut]:
    """角色详情。"""
    return ok(_to_out(_get_character(session, character_id, user)))


@router.patch("/characters/{character_id}", response_model=ApiResponse[CharacterOut])
def update_character(
    character_id: UUID,
    payload: CharacterUpdate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[CharacterOut]:
    """更新角色。子表按对象整体覆盖；goals 走「先清后建」保证与表单一致。"""
    character = _get_character(session, character_id, user)
    lock_world_edit(session, character.world_id)
    session.refresh(character)

    if payload.name is not None:
        character.name = payload.name
    if payload.status is not None:
        character.status = payload.status

    if payload.identity is not None:
        _upsert_child(session, CharacterIdentity, character.id, payload.identity.model_dump())
    if payload.personality is not None:
        _upsert_child(
            session, CharacterPersonality, character.id, payload.personality.model_dump()
        )
    if payload.behavior_rules is not None:
        _upsert_child(
            session, CharacterBehaviorRules, character.id, payload.behavior_rules.model_dump()
        )
    if payload.emotion_state is not None:
        _upsert_child(
            session, CharacterEmotionState, character.id, payload.emotion_state.model_dump()
        )
    if payload.goals is not None:
        for old in session.scalars(
            select(CharacterGoal).where(CharacterGoal.character_id == character.id)
        ).all():
            session.delete(old)
        session.flush()
        for goal in payload.goals:
            session.add(CharacterGoal(character_id=character.id, **goal.model_dump()))
    if payload.runtime_state is not None:
        _upsert_child(
            session, CharacterRuntimeState, character.id, payload.runtime_state.model_dump()
        )

    session.commit()
    session.refresh(character)
    return ok(_to_out(character))


@router.delete("/characters/{character_id}", status_code=204)
def delete_character(
    character_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> None:
    """删除角色：状态子表与相关关系由级联 / 外键清理。"""
    character = _get_character(session, character_id, user)
    lock_world_edit(session, character.world_id)
    session.delete(character)
    session.commit()
