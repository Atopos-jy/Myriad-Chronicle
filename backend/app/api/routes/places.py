"""山河志路由：世界内地点的新增、查询、改名与删除。

所有接口要求登录，且地点所属世界必须归当前用户所有。
层级只允许在世界内部生长：上级地点必须同属一个世界，也不允许成环。
"""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_owned_world
from app.api.response import ApiResponse, ok
from app.api.schemas.place import PlaceCreate, PlaceOut, PlaceUpdate
from app.models.place import Place
from app.models.user import User
from app.services.execution_lock import lock_world_edit
from app.storage.pg import get_session

router = APIRouter(tags=["places"])

#: 上溯深度上限：数据里若已存在环，也要能停下来而不是死循环
_MAX_DEPTH = 64


def _get_place(session: Session, place_id: UUID, user: User) -> Place:
    """取地点并校验归属（越权与不存在都 404）。"""
    place = session.get(Place, place_id)
    if place is None:
        raise HTTPException(status_code=404, detail="地点不存在")
    get_owned_world(place.world_id, user, session)
    return place


def _check_parent(
    session: Session, world_id: UUID, parent_id: UUID | None, place_id: UUID | None = None
) -> None:
    """上级地点必须同属该世界，且不能把自己或自己的下级当成上级。"""
    if parent_id is None:
        return
    if place_id is not None and parent_id == place_id:
        raise HTTPException(status_code=400, detail="上级地点不能是自己")

    parent = session.get(Place, parent_id)
    if parent is None or parent.world_id != world_id:
        raise HTTPException(status_code=404, detail="上级地点不存在于该世界")

    cursor: Place | None = parent
    for _ in range(_MAX_DEPTH):
        if cursor is None:
            return
        if place_id is not None and cursor.id == place_id:
            raise HTTPException(status_code=400, detail="上级地点不能是自己的下级")
        cursor = session.get(Place, cursor.parent_id) if cursor.parent_id else None
    raise HTTPException(status_code=400, detail="地点层级过深或存在循环，请先整理上级关系")


def _check_position(position_x: float | None, position_y: float | None) -> None:
    """坐标要么同时给出，要么都为空：只给一个轴无法在地图上定位。"""
    if (position_x is None) != (position_y is None):
        raise HTTPException(status_code=422, detail="横纵坐标必须同时提供或同时留空")


@router.get("/worlds/{world_id}/places", response_model=ApiResponse[list[PlaceOut]])
def list_places(
    world_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[list[PlaceOut]]:
    """某世界的全部地点，按名称排序；层级由 parent_id 表达，前端自行组树。"""
    get_owned_world(world_id, user, session)
    stmt = select(Place).where(Place.world_id == world_id).order_by(Place.name.asc())
    return ok([PlaceOut.model_validate(place) for place in session.scalars(stmt).all()])


@router.post("/worlds/{world_id}/places", response_model=ApiResponse[PlaceOut], status_code=201)
def create_place(
    world_id: UUID,
    payload: PlaceCreate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[PlaceOut]:
    """在世界下新增地点。未给坐标即进入「待放置」，由主神稍后手动落点。"""
    world = get_owned_world(world_id, user, session)
    lock_world_edit(session, world.id)
    _check_parent(session, world.id, payload.parent_id)
    _check_position(payload.position_x, payload.position_y)

    place = Place(
        world_id=world.id,
        name=payload.name.strip(),
        description=payload.description.strip(),
        kind=payload.kind,
        parent_id=payload.parent_id,
        position_x=payload.position_x,
        position_y=payload.position_y,
    )
    session.add(place)
    session.commit()
    session.refresh(place)
    return ok(PlaceOut.model_validate(place), code=201)


@router.patch("/places/{place_id}", response_model=ApiResponse[PlaceOut])
def update_place(
    place_id: UUID,
    payload: PlaceUpdate,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> ApiResponse[PlaceOut]:
    """局部更新地点：只改动传入的字段。

    `position_x` / `position_y` 显式传 null 表示撤回到「待放置」。
    已放置的坐标只在本接口被显式修改时变化，不会被其它地点的增删影响。
    """
    place = _get_place(session, place_id, user)
    lock_world_edit(session, place.world_id)
    session.refresh(place)
    data = payload.model_dump(exclude_unset=True)

    if "parent_id" in data:
        _check_parent(session, place.world_id, data["parent_id"], place.id)
    for field in ("name", "description"):
        if field in data and data[field] is not None:
            data[field] = data[field].strip()
    if "name" in data and not data["name"]:
        raise HTTPException(status_code=422, detail="地点名称不能为空")

    # 只改了一个轴时，与库里的另一个轴组成最终状态再校验
    next_x = data.get("position_x", place.position_x)
    next_y = data.get("position_y", place.position_y)
    _check_position(next_x, next_y)

    for field, value in data.items():
        setattr(place, field, value)
    session.commit()
    session.refresh(place)
    return ok(PlaceOut.model_validate(place))


@router.delete("/places/{place_id}", status_code=204)
def delete_place(
    place_id: UUID,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> None:
    """删除地点：下级地点脱离层级保留，不连带删除。

    显式把子地点的 parent_id 置空，而不只依赖外键的 ON DELETE SET NULL——
    行为由应用保证，换库或本地 SQLite 调试时结果一致。
    """
    place = _get_place(session, place_id, user)
    lock_world_edit(session, place.world_id)
    session.refresh(place)
    children = session.scalars(select(Place).where(Place.parent_id == place.id)).all()
    for child in children:
        child.parent_id = None
    session.delete(place)
    session.commit()
