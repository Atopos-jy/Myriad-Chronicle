"""认证路由：注册 / 登录 / 当前用户。

注册与登录都直接返回 token，用户填完表单即可进入应用，不必再登录一次。
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.api.response import ApiResponse, ok
from app.api.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserOut,
)
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.storage.pg import get_session

router = APIRouter(tags=["auth"])


def _issue(user: User) -> TokenResponse:
    """签发 token 并附上用户信息。"""
    return TokenResponse(
        access_token=create_access_token(user.id),
        user=UserOut.model_validate(user),
    )


@router.post("/auth/register", response_model=ApiResponse[TokenResponse], status_code=201)
def register(
    payload: RegisterRequest, session: Session = Depends(get_session)
) -> ApiResponse[TokenResponse]:
    """注册新用户。邮箱统一转小写存储与比对。"""
    email = payload.email.strip().lower()
    if session.scalar(select(User).where(User.email == email)) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="该邮箱已注册")

    user = User(
        email=email,
        username=payload.username.strip(),
        hashed_password=hash_password(payload.password),
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return ok(_issue(user), code=201)


@router.post("/auth/login", response_model=ApiResponse[TokenResponse])
def login(payload: LoginRequest, session: Session = Depends(get_session)) -> ApiResponse[TokenResponse]:
    """登录。账号不存在与密码错误返回同一文案，避免被拿来枚举注册邮箱。"""
    email = payload.email.strip().lower()
    user = session.scalar(select(User).where(User.email == email))
    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="邮箱或密码错误"
        )
    return ok(_issue(user))


@router.get("/auth/me", response_model=ApiResponse[UserOut])
def read_me(user: User = Depends(get_current_user)) -> ApiResponse[UserOut]:
    """当前登录用户。前端刷新页面时用它恢复登录态。"""
    return ok(UserOut.model_validate(user))
