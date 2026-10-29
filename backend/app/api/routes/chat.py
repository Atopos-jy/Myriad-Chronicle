"""对话路由：以 SSE 流式返回团队输出。"""

from fastapi import APIRouter, Depends
from sse_starlette.sse import EventSourceResponse

from app.api.deps import get_current_user
from app.api.schemas.chat import ChatRequest
from app.models.user import User
from app.services.chat_service import stream_chat

router = APIRouter(tags=["chat"])


@router.post("/chat")
async def chat(
    req: ChatRequest, user: User = Depends(get_current_user)
) -> EventSourceResponse:
    """接收用户消息，逐块推送 Agent 输出（text/event-stream）。"""
    return EventSourceResponse(
        stream_chat(req.message, req.session_id, user_id=user.id),
        # 禁止中间层缓冲，保证分片实时到达前端
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
