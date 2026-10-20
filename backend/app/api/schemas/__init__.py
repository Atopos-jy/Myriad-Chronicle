"""接口的请求/响应 Pydantic 模型，与前端 types/api.ts 对齐。"""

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
from app.api.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserOut,
)
from app.api.schemas.chat import ChatChunk, ChatRequest
from app.api.schemas.relationship import (
    RelationshipCreate,
    RelationshipOut,
    RelationshipUpdate,
)
from app.api.schemas.world import (
    WorldCreate,
    WorldListItem,
    WorldOut,
    WorldSetting,
    WorldUpdate,
)

__all__ = [
    "ChatRequest",
    "ChatChunk",
    "RegisterRequest",
    "LoginRequest",
    "TokenResponse",
    "UserOut",
    "WorldCreate",
    "WorldUpdate",
    "WorldOut",
    "WorldListItem",
    "WorldSetting",
    "CharacterCreate",
    "CharacterUpdate",
    "CharacterOut",
    "IdentityIn",
    "PersonalityIn",
    "BehaviorRulesIn",
    "EmotionIn",
    "GoalIn",
    "RelationshipCreate",
    "RelationshipUpdate",
    "RelationshipOut",
]
