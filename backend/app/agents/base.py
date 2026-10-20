"""Agent 基础封装：统一模型、存储与常用开关，避免每个子 Agent 重复配置。"""

from typing import Any

from agno.agent import Agent
from agno.models.openai import OpenAIChat

from app.core.settings import settings
from app.storage.db import get_db


def build_model() -> OpenAIChat:
    """构建指向 OpenAI 兼容网关的模型实例。"""
    return OpenAIChat(
        id=settings.OPENAI_MODEL,
        api_key=settings.OPENAI_API_KEY,
        base_url=settings.OPENAI_BASE_URL,
        # 该网关沿用 OpenAI 旧版角色命名，这里做一次映射。
        # 注意：agno 的 role_map 是「整体替换」而非与 default_role_map 合并，
        # 少写任何一个键都会在发消息时 KeyError（例如只写 developer 会漏掉 system）。
        role_map={
            "system": "system",
            "user": "user",
            "assistant": "assistant",
            "tool": "function",
            "model": "assistant",
        },
    )


def build_agent(
    name: str,
    role: str,
    instructions: str | None = None,
    tools: list[Any] | None = None,
    *,
    markdown: bool = True,
    add_history_to_context: bool = True,
    **kwargs: Any,
) -> Agent:
    """装配一个子 Agent：默认 markdown 输出、共享会话库、保留历史。

    markdown / add_history_to_context 必须显式声明为形参，不能只放在 **kwargs 里：
    否则子 Agent 想覆盖默认值时会与下面的同名实参冲突，
    报「got multiple values for keyword argument」。
    """
    return Agent(
        name=name,
        role=role,
        model=build_model(),
        instructions=instructions,
        tools=tools or [],
        db=get_db(),
        markdown=markdown,
        add_history_to_context=add_history_to_context,
        **kwargs,
    )
