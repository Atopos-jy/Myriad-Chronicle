"""记忆与运行时状态路由。

记忆检索目前走 PostgreSQL：importance 降序 + 时间降序 + 内容关键词。
等接入向量库后，把 list_memories 的检索换成语义召回即可，接口契约不变。
"""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_owned_world
from app.api.response import ApiResponse, ok
from app.api.schemas.memory import (
    MemoryCreate,
    MemoryOut,
    MemoryUpdate,
    RuntimeStateIn,
    RuntimeStateOut,
)
from app.models.character import Character, CharacterRuntimeState
from app.models.memory import CharacterMemory
from app.models.user import User
from app.services.execution_lock import lock_world_edit
from app.storage.pg import get_session

router = APIRouter(tags=["memory"])


def _get_owned_character(session: Session, character_id: UUID, user: User) -> Character:
    """取角色并校验其世界归属。"""
    character = session.get(Character, character_id)
    if character is None:
        raise HTTPException(status_code=404, detail="角色不存在")
    get_owned_world(character.world_id, user, session)
    return character


def _get_owned_memory(session: Session, memory_id: UUID, user: User) -> CharacterMemory:
    """取记忆并校验归属。"""
    memory = session.get(CharacterMemory, memory_id)
    if memory is None:
        raise HTTPException(status_code=404, detail="记忆不存在")
    get_owned_world(memory.character.world_id, user, session)
    return memory


@router.get("/worlds/{world_id}/memories", response_model=ApiResponse[list[MemoryOut]])
def list_memories(
    world_id: UUID,
    character_id: UUID | None = Query(None, description="按角色筛选"),
    memory_type: str | None = Query(None, description="short_term / long_term / core_fact"),
    q: str | None = Query(None, description="内容关键词"),
    limit: int = Query(100, ge=1, le=500),
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[list[MemoryOut]]:
    """某世界下的记忆。重要度优先，其次时间倒序。"""
    get_owned_world(world_id, user, session)

    stmt = (
        select(CharacterMemory)
        .join(Character, Character.id == CharacterMemory.character_id)
        .where(Character.world_id == world_id)
    )
    if character_id is not None:
        stmt = stmt.where(CharacterMemory.character_id == character_id)
    if memory_type is not None:
        stmt = stmt.where(CharacterMemory.memory_type == memory_type)
    if q:
        stmt = stmt.where(CharacterMemory.content.ilike(f"%{q}%"))

    stmt = stmt.order_by(
        CharacterMemory.importance.desc(), CharacterMemory.created_at.desc()
    ).limit(limit)
    return ok([MemoryOut.model_validate(m) for m in session.scalars(stmt).all()])


@router.post("/characters/{character_id}/memories", response_model=ApiResponse[MemoryOut], status_code=201)
def create_memory(
    character_id: UUID,
    payload: MemoryCreate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[MemoryOut]:
    """给角色新增一条记忆。"""
    character = _get_owned_character(session, character_id, user)
    lock_world_edit(session, character.world_id)
    session.refresh(character)
    memory = CharacterMemory(character_id=character.id, **payload.model_dump())
    session.add(memory)
    session.commit()
    session.refresh(memory)
    return ok(MemoryOut.model_validate(memory), code=201)


@router.patch("/memories/{memory_id}", response_model=ApiResponse[MemoryOut])
def update_memory(
    memory_id: UUID,
    payload: MemoryUpdate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[MemoryOut]:
    """更新记忆。"""
    memory = _get_owned_memory(session, memory_id, user)
    lock_world_edit(session, memory.character.world_id)
    session.refresh(memory)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(memory, field, value)
    session.commit()
    session.refresh(memory)
    return ok(MemoryOut.model_validate(memory))


@router.delete("/memories/{memory_id}", status_code=204)
def delete_memory(
    memory_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> None:
    """删除记忆。"""
    memory = _get_owned_memory(session, memory_id, user)
    lock_world_edit(session, memory.character.world_id)
    session.delete(memory)
    session.commit()


@router.get("/characters/{character_id}/runtime-state", response_model=ApiResponse[RuntimeStateOut])
def get_runtime_state(
    character_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[RuntimeStateOut]:
    """读取运行时状态。没有记录时懒创建一条默认值，避免前端处理 404。"""
    character = _get_owned_character(session, character_id, user)
    state = character.runtime_state
    if state is None:
        lock_world_edit(session, character.world_id)
        session.refresh(character)
        state = character.runtime_state
        if state is None:
            state = CharacterRuntimeState(character_id=character.id)
            session.add(state)
            session.commit()
            session.refresh(state)
    return ok(RuntimeStateOut.model_validate(state))


@router.put("/characters/{character_id}/runtime-state", response_model=ApiResponse[RuntimeStateOut])
def upsert_runtime_state(
    character_id: UUID,
    payload: RuntimeStateIn,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[RuntimeStateOut]:
    """写入运行时状态（覆盖式）。"""
    character = _get_owned_character(session, character_id, user)
    lock_world_edit(session, character.world_id)
    session.refresh(character)
    state = character.runtime_state
    if state is None:
        state = CharacterRuntimeState(character_id=character.id, **payload.model_dump())
        session.add(state)
    else:
        for field, value in payload.model_dump().items():
            setattr(state, field, value)
    session.commit()
    session.refresh(state)
    return ok(RuntimeStateOut.model_validate(state))
