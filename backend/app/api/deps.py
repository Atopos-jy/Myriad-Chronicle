"""FastAPI 依赖：解析 Bearer token 得到当前登录用户。"""

from uuid import UUID

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.models.user import User
from app.models.world import World
from app.storage.pg import get_session

# auto_error=False：缺失头部时我们自己抛中文 401，而不是 FastAPI 的英文 403
bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    session: Session = Depends(get_session),
) -> User:
    """从 Authorization 头取当前用户；未登录或 token 失效一律 401。"""
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="未登录",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = decode_access_token(credentials.credentials)
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="登录已失效，请重新登录",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = session.get(User, user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="用户不存在"
        )
    return user


def get_owned_world(world_id: UUID, user: User, session: Session) -> World:
    """取世界并校验归属：不存在与越权都返回 404，避免泄露他人世界的存在性。"""
    world = session.get(World, world_id)
    if world is None or world.owner_id != user.id:
        raise HTTPException(status_code=404, detail="世界不存在")
    return world
