"""ORM 模型包：导入本包即注册全部实体到 Base.metadata。"""

from app.models.character import (
    Character,
    CharacterBehaviorRules,
    CharacterEmotionState,
    CharacterGoal,
    CharacterIdentity,
    CharacterPersonality,
    CharacterRuntimeState,
)
from app.models.memory import CharacterMemory
from app.models.place import Place
from app.models.relationship import CharacterRelationship
from app.models.story import Chapter, Ending, StoryBranch, StoryEvent, WorldSnapshot
from app.models.user import User
from app.models.world import World

__all__ = [
    "User",
    "Character",
    "CharacterBehaviorRules",
    "CharacterEmotionState",
    "CharacterGoal",
    "CharacterIdentity",
    "CharacterMemory",
    "CharacterPersonality",
    "CharacterRelationship",
    "CharacterRuntimeState",
    "Chapter",
    "Ending",
    "Place",
    "StoryBranch",
    "StoryEvent",
    "WorldSnapshot",
    "World",
]
