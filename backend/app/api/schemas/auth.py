"""认证接口的请求与响应模型。

邮箱只做基本格式校验（正则），不引入 email-validator：
真正的可用性由「发送验证邮件」保证，这里挡住明显输错即可。
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


class RegisterRequest(BaseModel):
    """注册：邮箱 + 昵称 + 密码。"""

    email: str = Field(..., pattern=EMAIL_PATTERN, description="登录邮箱")
    username: str = Field(..., min_length=1, max_length=60, description="昵称")
    password: str = Field(..., min_length=8, max_length=128, description="密码至少 8 位")


class LoginRequest(BaseModel):
    """登录：邮箱 + 密码。"""

    email: str = Field(..., pattern=EMAIL_PATTERN)
    password: str = Field(...)


class UserOut(BaseModel):
    """用户信息。不含任何凭据字段。"""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    username: str
    created_at: datetime


class TokenResponse(BaseModel):
    """登录 / 注册成功返回：token + 用户。前端一次拿到，省掉再查一次 /me。"""

    access_token: str
    token_type: str = "bearer"
    user: UserOut
