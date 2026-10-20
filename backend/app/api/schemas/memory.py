"""记忆与运行时状态的请求 / 响应模型。

对应《世界模型设计文档》§2.4（Memory）与 §2.2.9（runtime_state）。
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class MemoryCreate(BaseModel):
    """新增一条记忆。"""

    memory_type: str = Field(
        "long_term", description="short_term / long_term / core_fact"
    )
    content: str = Field(..., min_length=1, description="记忆内容")
    importance: int = Field(50, ge=0, le=100, description="重要度，越高越易被检索命中")
    emotion_tag: list[str] = Field(default_factory=list, description="情感标签")
    source_event: UUID | None = Field(None, description="来源事件 ID")


class MemoryUpdate(BaseModel):
    """更新记忆：全部字段可选。"""

    memory_type: str | None = None
    content: str | None = Field(None, min_length=1)
    importance: int | None = Field(None, ge=0, le=100)
    emotion_tag: list[str] | None = None


class MemoryOut(BaseModel):
    """记忆详情。"""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    character_id: UUID
    memory_type: str
    content: str
    importance: int
    emotion_tag: list[str]
    source_event: UUID | None
    created_at: datetime


class RuntimeStateIn(BaseModel):
    """运行时状态：高频变化字段。"""

    health: int = Field(100, ge=0, description="生命值")
    location: str = Field("", description="当前地点")
    current_chapter: UUID | None = Field(None, description="当前章节")


class RuntimeStateOut(BaseModel):
    """运行时状态详情。"""

    model_config = ConfigDict(from_attributes=True)

    character_id: UUID
    health: int
    location: str
    current_chapter: UUID | None
    updated_at: datetime
