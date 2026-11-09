"""世界路由：故事世界的增删改查。

所有接口要求登录。公开目录只展示授权简介，管理接口仅限归属者。
"""

from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_owned_world
from app.api.response import ApiResponse, ok
from app.api.schemas.world import PublicWorldItem, WorldCreate, WorldListItem, WorldOut, WorldUpdate
from app.models.character import Character
from app.models.user import User
from app.models.world import World
from app.services.execution_lock import lock_world_edit
from app.storage.pg import get_session

router = APIRouter(tags=["worlds"])


def _get_world(session: Session, world_id: UUID, user: User) -> World:
    """取世界并校验归属（越权与不存在都按 404 处理）。"""
    return get_owned_world(world_id, user, session)


@router.get("/discover/worlds", response_model=ApiResponse[list[PublicWorldItem]])
def discover_worlds(
    session: Session = Depends(get_session),
    _user: User = Depends(get_current_user),
) -> ApiResponse[list[PublicWorldItem]]:
    stmt = select(World).where(World.setting.contains({"discoverable": True})).order_by(World.updated_at.desc())
    return ok([PublicWorldItem.model_validate(world) for world in session.scalars(stmt)])


@router.get("/worlds", response_model=ApiResponse[list[WorldListItem]])
def list_worlds(
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[list[WorldListItem]]:
    """当前用户的世界列表：倒序返回，附带每个世界的角色数。"""
    stmt = (
        select(World, func.count(Character.id).label("character_count"))
        .outerjoin(Character, Character.world_id == World.id)
        .where(World.owner_id == user.id)
        .group_by(World.id)
        .order_by(World.created_at.desc())
    )
    return ok([
        WorldListItem(
            id=world.id,
            name=world.name,
            description=world.description,
            genre=world.genre,
            created_at=world.created_at,
            updated_at=world.updated_at,
            character_count=count,
        )
        for world, count in session.execute(stmt).all()
    ])


@router.post("/worlds", response_model=ApiResponse[WorldOut], status_code=201)
def create_world(
    payload: WorldCreate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[WorldOut]:
    """创建世界，归属设为当前用户。"""
    world = World(
        owner_id=user.id,
        name=payload.name,
        description=payload.description,
        genre=payload.genre,
        setting=payload.setting.model_dump(),
        rules=payload.rules,
        global_state=payload.global_state,
        timeline=payload.timeline,
    )
    session.add(world)
    session.commit()
    session.refresh(world)
    return ok(WorldOut.model_validate(world), code=201)


@router.get("/worlds/{world_id}", response_model=ApiResponse[WorldOut])
def get_world(
    world_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[WorldOut]:
    """世界详情。"""
    return ok(WorldOut.model_validate(_get_world(session, world_id, user)))


@router.patch("/worlds/{world_id}", response_model=ApiResponse[WorldOut])
def update_world(
    world_id: UUID,
    payload: WorldUpdate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[WorldOut]:
    """局部更新世界：只改动传入的字段。

    setting 是 JSONB：按字段合并而非整体替换，未传的键（包括模型未声明的
    扩展键）保留原值。否则「只改叙事基调」会顺手把时代、地理和公开状态
    重置成默认值，损失不可逆。
    """
    world = _get_world(session, world_id, user)
    lock_world_edit(session, world.id)
    session.refresh(world)
    data = payload.model_dump(exclude_unset=True)

    # 四个 JSONB 列一律按键合并，不整体替换。前端编辑规则表单时只发改动过的键，
    # 整块覆盖会把没出现在表单里的扩展规则一起抹掉。
    for column in ("setting", "rules", "global_state", "timeline"):
        patch = data.pop(column, None)
        if patch is None:
            continue
        # 显式传 null 的键视为「保持原值」：列不允许 NULL，且 JSONB 里存 null
        # 会让读取方拿到 None 而不是契约里的默认值
        merged = {**(getattr(world, column) or {})}
        for key, value in patch.items():
            if column == "rules" and value is None:
                merged.pop(key, None)
            elif value is not None:
                merged[key] = value
        data[column] = merged

    for field, value in data.items():
        setattr(world, field, value)
    session.commit()
    session.refresh(world)
    return ok(WorldOut.model_validate(world))


@router.delete("/worlds/{world_id}", status_code=204)
def delete_world(
    world_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> None:
    """删除世界：角色与关系由外键 ondelete=CASCADE 一并清理。"""
    world = _get_world(session, world_id, user)
    lock_world_edit(session, world.id)
    session.delete(world)
    session.commit()
