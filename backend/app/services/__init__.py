"""业务层：组装 Team、驱动流式输出、统一处理异常。"""

from app.services.chat_service import stream_chat

__all__ = ["stream_chat"]
