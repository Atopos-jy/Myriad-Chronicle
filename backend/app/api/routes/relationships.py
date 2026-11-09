"""人物关系路由：有向关系的增删改查。

所有接口要求登录；通过关系所属世界校验归属。
"""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, aliased

from app.api.deps import get_current_user, get_owned_world
from app.api.response import ApiResponse, ok
from app.api.schemas.relationship import (
    RelationshipCreate,
    RelationshipOut,
    RelationshipUpdate,
)
from app.models.character import Character
from app.models.relationship import CharacterRelationship
from app.models.user import User
from app.services.execution_lock import lock_world_edit
from app.storage.pg import get_session

router = APIRouter(tags=["relationships"])

# 同一个查询里要两次引用 characters 表，用别名消歧
FromCharacter = aliased(Character)
ToCharacter = aliased(Character)


def _get_relationship(
    session: Session, relationship_id: UUID, user: User
) -> CharacterRelationship:
    """取关系并校验其所属世界归属当前用户。"""
    rel = session.get(CharacterRelationship, relationship_id)
    if rel is None:
        raise HTTPException(status_code=404, detail="关系不存在")
    get_owned_world(rel.world_id, user, session)
    return rel


def _get_owned_character(session: Session, character_id: UUID, user: User) -> Character:
    """取角色并校验其世界归属。"""
    character = session.get(Character, character_id)
    if character is None:
        raise HTTPException(status_code=404, detail="角色不存在")
    get_owned_world(character.world_id, user, session)
    return character


def _out(rel: CharacterRelationship, from_name: str, to_name: str) -> RelationshipOut:
    """关系 ORM → 响应模型，补上两端角色名。"""
    return RelationshipOut(
        id=rel.id,
        world_id=rel.world_id,
        from_character_id=rel.from_character_id,
        to_character_id=rel.to_character_id,
        type=rel.type,
        trust=rel.trust,
        intimacy=rel.intimacy,
        summary=rel.summary,
        updated_at=rel.updated_at,
        from_character_name=from_name,
        to_character_name=to_name,
    )


@router.get("/worlds/{world_id}/relationships", response_model=ApiResponse[list[RelationshipOut]])
def list_relationships(
    world_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[list[RelationshipOut]]:
    """某世界下的全部关系，供前端关系图一次性渲染。"""
    get_owned_world(world_id, user, session)
    stmt = (
        select(CharacterRelationship, FromCharacter.name, ToCharacter.name)
        .join(FromCharacter, FromCharacter.id == CharacterRelationship.from_character_id)
        .join(ToCharacter, ToCharacter.id == CharacterRelationship.to_character_id)
        .where(CharacterRelationship.world_id == world_id)
    )
    return ok([_out(rel, from_name, to_name) for rel, from_name, to_name in session.execute(stmt)])


@router.post(
    "/characters/{character_id}/relationships", response_model=ApiResponse[RelationshipOut], status_code=201
)
def create_relationship(
    character_id: UUID,
    payload: RelationshipCreate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[RelationshipOut]:
    """以 character_id 为关系主体，创建一条指向 to_character_id 的有向关系。"""
    source = _get_owned_character(session, character_id, user)
    lock_world_edit(session, source.world_id)
    session.refresh(source)
    target = _get_owned_character(session, payload.to_character_id, user)

    if source.world_id != target.world_id:
        raise HTTPException(status_code=400, detail="两个角色不属于同一个世界")
    if source.id == target.id:
        raise HTTPException(status_code=400, detail="不能与自身建立关系")

    rel = CharacterRelationship(
        world_id=source.world_id,
        from_character_id=source.id,
        to_character_id=target.id,
        type=payload.type,
        trust=payload.trust,
        intimacy=payload.intimacy,
        summary=payload.summary,
    )
    session.add(rel)
    session.commit()
    session.refresh(rel)
    return ok(_out(rel, source.name, target.name), code=201)


@router.patch("/relationships/{relationship_id}", response_model=ApiResponse[RelationshipOut])
def update_relationship(
    relationship_id: UUID,
    payload: RelationshipUpdate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[RelationshipOut]:
    """局部更新关系。"""
    rel = _get_relationship(session, relationship_id, user)
    lock_world_edit(session, rel.world_id)
    session.refresh(rel)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(rel, field, value)
    session.commit()
    session.refresh(rel)
    from_name = session.get(Character, rel.from_character_id).name
    to_name = session.get(Character, rel.to_character_id).name
    return ok(_out(rel, from_name, to_name))


@router.delete("/relationships/{relationship_id}", status_code=204)
def delete_relationship(
    relationship_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> None:
    """删除关系。"""
    rel = _get_relationship(session, relationship_id, user)
    lock_world_edit(session, rel.world_id)
    session.delete(rel)
    session.commit()
