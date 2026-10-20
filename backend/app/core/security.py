"""密码哈希与 JWT 签发 / 校验。

密码哈希用标准库 hashlib.pbkdf2_hmac（PBKDF2-SHA256 + 随机盐 + 定时安全比对），
不引入 bcrypt / passlib：省掉一个带 C 扩展的依赖，也避免 passlib 与新版本
bcrypt 的兼容问题。PBKDF2-SHA256 配 20 万轮迭代在 OWASP 建议范围内。
"""

import hashlib
import hmac
import secrets
import uuid
from datetime import datetime, timedelta, timezone

import jwt

from app.core.settings import settings

ALGORITHM = "HS256"
PBKDF2_ITERATIONS = 200_000
_SALT_BYTES = 16
_HASH_NAME = "sha256"


def hash_password(password: str) -> str:
    """生成 `算法$迭代次数$盐$摘要` 形式的密码串，迭代次数入串便于日后升级。"""
    salt = secrets.token_bytes(_SALT_BYTES)
    digest = hashlib.pbkdf2_hmac(
        _HASH_NAME, password.encode("utf-8"), salt, PBKDF2_ITERATIONS
    )
    return f"pbkdf2_{_HASH_NAME}${PBKDF2_ITERATIONS}${salt.hex()}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    """校验密码。任何解析失败都视为不匹配，不抛异常给调用方。"""
    try:
        algorithm, iterations, salt_hex, digest_hex = stored.split("$")
        if algorithm != f"pbkdf2_{_HASH_NAME}":
            return False
        digest = hashlib.pbkdf2_hmac(
            _HASH_NAME,
            password.encode("utf-8"),
            bytes.fromhex(salt_hex),
            int(iterations),
        )
    except (ValueError, TypeError):
        return False
    # 定时安全比对，避免通过响应时间侧信道探测摘要
    return hmac.compare_digest(digest.hex(), digest_hex)


def create_access_token(user_id: uuid.UUID) -> str:
    """签发 access token，sub 存用户 ID。"""
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    return jwt.encode(
        {"sub": str(user_id), "exp": expire},
        settings.SECRET_KEY,
        algorithm=ALGORITHM,
    )


def decode_access_token(token: str) -> uuid.UUID | None:
    """解析 token，失败（过期 / 签名不符 / 结构异常）返回 None。"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[ALGORITHM])
        sub = payload.get("sub")
        if not isinstance(sub, str):
            return None
        return uuid.UUID(sub)
    except (jwt.PyJWTError, ValueError):
        return None
