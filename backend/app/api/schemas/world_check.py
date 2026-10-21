"""世界规则校验的请求与响应模型。"""

from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field


class WorldCheckRequest(BaseModel):
    """独立的预校验请求"""

    event: str = Field(..., min_length=1)
    participants: list[UUID] = Field(default_factory=list)


class EventCheckResult(BaseModel):
    """校验结论"""

    allowed: bool = Field(..., strict=True)
    violations: list[str] = Field(default_factory=list)
    reason: str = ""
    # precheck / world_agent / fallback, 便于排查是谁下的结论
    checked_by: Literal["precheck", "world_agent", "fallback"] = "world_agent"
