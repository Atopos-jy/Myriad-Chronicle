"""人物关系接口的请求与响应模型。

关系是有向的：A→B 与 B→A 各自独立，信任度不必对称。
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class RelationshipCreate(BaseModel):
    """创建一条有向关系。"""

    to_character_id: UUID = Field(..., description="关系对象")
    type: str = Field("相识", description="关系类型：盟友 / 敌对 / 师徒 / 血亲 等")
    trust: int = Field(0, ge=-100, le=100, description="信任度 -100~100")
    intimacy: int = Field(0, ge=-100, le=100, description="亲密度")
    summary: str = Field("", description="关系摘要")


class RelationshipUpdate(BaseModel):
    """更新关系：全部字段可选。"""

    type: str | None = None
    trust: int | None = Field(None, ge=-100, le=100)
    intimacy: int | None = Field(None, ge=-100, le=100)
    summary: str | None = None


class RelationshipOut(BaseModel):
    """关系详情。带两端角色名，前端关系图无需再查一次角色表。"""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    world_id: UUID
    from_character_id: UUID
    to_character_id: UUID
    type: str
    trust: int
    intimacy: int
    summary: str
    updated_at: datetime

    from_character_name: str = ""
    to_character_name: str = ""
