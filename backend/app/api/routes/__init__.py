"""路由注册。"""

from app.api.routes.agent import router as agent_router
from app.api.routes.auth import router as auth_router
from app.api.routes.characters import router as characters_router
from app.api.routes.chat import router as chat_router
from app.api.routes.memory import router as memory_router
from app.api.routes.places import router as places_router
from app.api.routes.relationships import router as relationships_router
from app.api.routes.story import router as story_router
from app.api.routes.worlds import router as worlds_router

__all__ = [
    "agent_router",
    "auth_router",
    "characters_router",
    "chat_router",
    "memory_router",
    "places_router",
    "relationships_router",
    "story_router",
    "worlds_router",
]
