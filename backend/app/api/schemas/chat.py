"""对话接口的请求与流式分片模型。"""

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    """一次对话请求。"""

    message: str = Field(..., description="用户输入")
    session_id: str = Field("default", description="会话 ID，用于延续上下文")


class ChatChunk(BaseModel):
    """SSE 单条数据帧（与前端 useAgentStream 的解析结果一致）。"""

    content: str = ""
    done: bool = False
    error: str | None = None

    # ---- Agent 元数据：供前端工作流画布 / 日志面板使用 ----
    # 均为可选，旧帧缺失时为 None，向后兼容
    event: str | None = None  # Agno RunEvent 名，如 "ToolCallStarted"
    agent_id: str | None = None  # 事件来源 Agent 的 id
    agent_name: str | None = None  # 事件来源 Agent 名（Leader 或子 Agent）
    tool_name: str | None = None  # 仅 ToolCall* 事件有值
