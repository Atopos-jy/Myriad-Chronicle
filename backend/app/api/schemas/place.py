"""山河志地点的请求与响应模型。"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class PlaceCreate(BaseModel):
    """新建地点。`parent_id` 留空表示直接挂在世界之下。"""

    name: str = Field(..., min_length=1, max_length=80)
    description: str = Field("", max_length=2000)
    parent_id: UUID | None = None


class PlaceUpdate(BaseModel):
    """局部更新；`parent_id` 显式传 null 表示脱离上级层级。"""

    name: str | None = Field(None, min_length=1, max_length=80)
    description: str | None = Field(None, max_length=2000)
    parent_id: UUID | None = None


class PlaceOut(BaseModel):
    """地点详情。层级由 `parent_id` 表达，前端自行组树。"""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    world_id: UUID
    name: str
    description: str
    parent_id: UUID | None
    created_at: datetime
    updated_at: datetime
