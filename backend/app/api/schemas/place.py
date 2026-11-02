"""山河志地点的请求与响应模型。

坐标是归一化的世界画布位置（0..1），不是浏览器像素：屏幕尺寸、画布宽高比
变化时地点不会错位。未放置的地点为 null，由主神在画布上手动落点。
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.place import DEFAULT_PLACE_KIND, PLACE_KINDS

#: 允许的地理形态，须与模型常量一致
PlaceKind = str


class PlaceCreate(BaseModel):
    """新建地点。`parent_id` 留空表示直接挂在世界之下。"""

    name: str = Field(..., min_length=1, max_length=80)
    description: str = Field("", max_length=2000)
    kind: str = Field(DEFAULT_PLACE_KIND, pattern=f"^({'|'.join(PLACE_KINDS)})$")
    parent_id: UUID | None = None
    position_x: float | None = Field(None, ge=0, le=1)
    position_y: float | None = Field(None, ge=0, le=1)


class PlaceUpdate(BaseModel):
    """局部更新；`parent_id` 显式传 null 表示脱离上级层级。"""

    name: str | None = Field(None, min_length=1, max_length=80)
    description: str | None = Field(None, max_length=2000)
    kind: str | None = Field(None, pattern=f"^({'|'.join(PLACE_KINDS)})$")
    parent_id: UUID | None = None
    position_x: float | None = Field(None, ge=0, le=1)
    position_y: float | None = Field(None, ge=0, le=1)


class PlaceOut(BaseModel):
    """地点详情。层级由 `parent_id` 表达，坐标由 `position_x/y` 表达。"""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    world_id: UUID
    name: str
    description: str
    kind: str
    parent_id: UUID | None
    position_x: float | None
    position_y: float | None
    created_at: datetime
    updated_at: datetime
