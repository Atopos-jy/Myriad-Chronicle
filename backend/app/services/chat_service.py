"""业务层：组装 Team、驱动流式输出、捕获异常。

Agno 的 run(stream=True) 是同步阻塞调用，直接放在 async 里会堵死事件循环，
因此放到后台线程执行，再用 asyncio.Queue 把分片回传给 SSE 生成器。

分片不再只取 content，而是投影为结构化 payload（event / agent_name / tool_name 等），
供前端工作流画布与日志面板使用。
"""

import asyncio
import json
import threading
from collections.abc import AsyncGenerator
from typing import Any
from uuid import UUID

from agno.team import Team

from app.agents.team import TEAM_NAME, build_team

# 需要透传的事件白名单：过滤掉逐 token 的噪音事件，避免刷爆前端
_EMIT_EVENTS = {
    "RunStarted",
    "RunContent",
    "RunContentCompleted",
    "RunCompleted",
    "ToolCallStarted",
    "ToolCallCompleted",
    "ToolCallError",
    "ReasoningStep",
    "RunError",
}


def get_team() -> Team:
    """每次请求独立构建 Team，避免共享可变的运行状态。"""
    return build_team()


def _to_payload(chunk: Any) -> dict:
    """把 Agno 的流式分片投影为 ChatChunk 的字段。"""
    content = getattr(chunk, "content", None)
    tool = getattr(chunk, "tool", None)
    return {
        # content 可能是结构化对象而非字符串，统一兜底为空串
        "content": content if isinstance(content, str) else "",
        "event": getattr(chunk, "event", None),
        "agent_id": getattr(chunk, "agent_id", None),
        "agent_name": getattr(chunk, "agent_name", None),
        "tool_name": getattr(tool, "tool_name", None),
    }


async def stream_chat(
    message: str, session_id: str, *, user_id: UUID
) -> AsyncGenerator[dict, None]:
    """把 Agno 的同步流式输出转换为 SSE 事件字典。"""
    try:
        team = get_team()
    except Exception as exc:  # 配置缺失、依赖未装等
        yield _frame(
            error=f"Team 初始化失败: {exc}", event="RunError", agent_name=TEAM_NAME
        )
        return

    # 空骨架阶段的明确提示，而不是抛一个难懂的运行期错误
    if not getattr(team, "members", None):
        yield _frame(
            error=(
                "尚未配置任何子 Agent。请在 app/agents/members/ 下新增 Agent，"
                "并注册到 app/agents/team/report_team.py 的 MEMBERS。"
            ),
            event="RunError",
            agent_name=TEAM_NAME,
        )
        return

    queue: asyncio.Queue[dict | None] = asyncio.Queue()
    loop = asyncio.get_running_loop()
    # UUID 长度固定；客户端会话名即使相同，也只能访问当前用户的历史。
    internal_session_id = f"{user_id}:{session_id}"

    def produce() -> None:
        """后台线程：跑同步流，把结构化分片投递回事件循环。"""
        try:
            for chunk in team.run(
                message, stream=True, session_id=internal_session_id, user_id=str(user_id)
            ):
                payload = _to_payload(chunk)
                # 放行条件：带文本，或属于白名单事件（工具/生命周期事件通常无文本）
                if not payload["content"] and payload["event"] not in _EMIT_EVENTS:
                    continue
                loop.call_soon_threadsafe(queue.put_nowait, payload)
        except Exception as exc:
            loop.call_soon_threadsafe(
                queue.put_nowait,
                {"content": "", "error": f"\n\n**错误**: {exc}", "event": "RunError"},
            )
        finally:
            loop.call_soon_threadsafe(queue.put_nowait, None)  # 结束哨兵

    threading.Thread(target=produce, daemon=True).start()

    while True:
        payload = await queue.get()
        if payload is None:
            break
        yield _frame(**payload)

    yield _frame(done=True)


def _frame(
    content: str = "",
    done: bool = False,
    error: str | None = None,
    event: str | None = None,
    agent_id: str | None = None,
    agent_name: str | None = None,
    tool_name: str | None = None,
) -> dict:
    """构造一条 SSE 数据帧；值为 None 的元数据字段直接省略，以减小帧体。"""
    payload: dict = {"content": content, "done": done, "error": error}
    for key, value in (
        ("event", event),
        ("agent_id", agent_id),
        ("agent_name", agent_name),
        ("tool_name", tool_name),
    ):
        if value is not None:
            payload[key] = value
    return {"event": "message", "data": json.dumps(payload, ensure_ascii=False)}
