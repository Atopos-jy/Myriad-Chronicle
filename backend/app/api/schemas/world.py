"""世界接口的请求与响应模型。

setting 用结构化子模型而非裸 dict，便于前端表单直接对应字段；
rules / global_state 保持自由 JSON，因为它们是用户自定义键值。
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class WorldSetting(BaseModel):
    """世界基础设定：不频繁变化的描述性信息。"""

    model_config = ConfigDict(extra="allow")

    era: str = Field("", description="时代背景，如「架空大唐」")
    geography: list[str] = Field(default_factory=list, description="地理信息")
    culture: str = Field("", description="文化体系")
    technology_level: str = Field("", description="科技水平")
    power_system: dict = Field(default_factory=dict, description="力量体系，如 {type: 武学, level: 9}")
    discoverable: bool = False
    narrative_tone: str = Field("", max_length=500)


class WorldCreate(BaseModel):
    """创建世界。"""

    name: str = Field(..., min_length=1, max_length=120, description="世界名称")
    description: str = Field("", description="世界简介")
    genre: str = Field("wuxia", description="世界类型：wuxia / scifi / fantasy / history")
    setting: WorldSetting = Field(default_factory=WorldSetting)
    rules: dict = Field(default_factory=dict, description="世界规则键值对")
    global_state: dict = Field(default_factory=dict, description="全局状态键值对")
    timeline: dict = Field(default_factory=dict, description="世界时间线与重大事件序列")


class WorldSettingPatch(BaseModel):
    """世界设定的局部补丁。

    与 WorldSetting 的区别：没有默认值，未传的字段不会出现在 dump 里，
    服务层据此只覆盖真正改动过的键，而不是整体替换 setting。

    extra="allow"：setting 是 JSONB，允许存在模型未声明的扩展键；
    显式传进来的扩展键要能原样落库，不能被 Pydantic 静默丢弃。
    """

    model_config = ConfigDict(extra="allow")

    era: str | None = None
    geography: list[str] | None = None
    culture: str | None = None
    technology_level: str | None = None
    power_system: dict | None = None
    discoverable: bool | None = None
    narrative_tone: str | None = Field(None, max_length=500)


class WorldUpdate(BaseModel):
    """更新世界：全部字段可选，只传需要改的。"""

    name: str | None = Field(None, min_length=1, max_length=120)
    description: str | None = None
    genre: str | None = None
    # 设定按字段合并，未传的键保留原值
    setting: WorldSettingPatch | None = None
    rules: dict | None = None
    global_state: dict | None = None
    timeline: dict | None = None


class WorldOut(BaseModel):
    """世界详情。"""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: str
    genre: str
    setting: dict
    rules: dict
    global_state: dict
    timeline: dict
    created_at: datetime
    updated_at: datetime


class WorldListItem(BaseModel):
    """世界列表项：比详情多一个角色数，供卡片展示。"""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: str
    genre: str
    created_at: datetime
    updated_at: datetime
    character_count: int = 0


class PublicWorldItem(BaseModel):
    """公开目录只返回创作者明确授权展示的简介字段。"""

    model_config = ConfigDict(from_attributes=True)
    id: UUID
    name: str
    description: str
    genre: str
    created_at: datetime
    updated_at: datetime
