"""角色接口的请求与响应模型：对应 spec 的七模块状态集合。

长期 / 短期目标合并在 goals 列表里，用 type 字段区分（与数据库表一致）。
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.api.schemas.memory import RuntimeStateIn, RuntimeStateOut


class IdentityIn(BaseModel):
    """人物身份：「这个角色是谁」。"""

    name: str = Field("", description="角色名称")
    age: int | None = Field(None, ge=0, le=100000)
    gender: str = ""
    occupation: str = Field("", description="职业或社会身份")
    origin: str = Field("", description="出生或成长地")
    background: str = Field("", description="历史背景")
    public_identity: str = Field("", description="公开身份")
    hidden_identity: list[str] = Field(default_factory=list, description="隐藏身份，需剧情条件解锁")


class PersonalityIn(BaseModel):
    """人格模型：「想做什么」。"""

    traits: list[str] = Field(default_factory=list, description="性格特征")
    values: list[str] = Field(default_factory=list, description="核心价值观")
    beliefs: list[str] = Field(default_factory=list, description="世界认知")
    fear: list[str] = Field(default_factory=list, description="恐惧来源")
    weakness: list[str] = Field(default_factory=list, description="性格弱点")


class BehaviorRulesIn(BaseModel):
    """行为规则：「允许做什么」。"""

    allow_rules: list[str] = Field(default_factory=list, description="允许行为")
    forbidden_rules: list[str] = Field(default_factory=list, description="禁止行为")
    conditional_rules: list[dict] = Field(
        default_factory=list, description="条件规则，如 {condition: 伙伴受袭, action: 优先救援}"
    )


class EmotionIn(BaseModel):
    """情绪状态：当前心理状态。"""

    primary_emotion: str = Field("平静", description="主要情绪")
    intensity: int = Field(50, ge=0, le=100, description="强度")
    cause: str = Field("", description="成因")
    duration: str = Field("", description="持续时间")


class GoalIn(BaseModel):
    """目标：type 区分长期 / 短期。"""

    type: str = Field("long", description="long / short")
    description: str = Field(..., description="目标内容")
    priority: int = Field(0, ge=0)
    progress: int = Field(0, ge=0, le=100)
    status: str = Field("进行中")
    deadline: str = Field("", description="仅短期目标使用")


class CharacterCreate(BaseModel):
    """创建角色：状态子表可选，未提供时落库为空默认值。"""

    name: str = Field(..., min_length=1, max_length=120)
    status: str = Field("active", description="active / frozen / deleted")
    identity: IdentityIn | None = None
    personality: PersonalityIn | None = None
    behavior_rules: BehaviorRulesIn | None = None
    emotion_state: EmotionIn | None = None
    goals: list[GoalIn] = Field(default_factory=list)
    runtime_state: RuntimeStateIn | None = None


class CharacterUpdate(BaseModel):
    """更新角色：子表整体替换（PUT 语义），便于前端「表单即对象」的编辑方式。"""

    name: str | None = Field(None, min_length=1, max_length=120)
    status: str | None = None
    identity: IdentityIn | None = None
    personality: PersonalityIn | None = None
    behavior_rules: BehaviorRulesIn | None = None
    emotion_state: EmotionIn | None = None
    goals: list[GoalIn] | None = None
    runtime_state: RuntimeStateIn | None = None


class CharacterOut(BaseModel):
    """角色详情：主表 + 七模块状态聚合。"""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    world_id: UUID
    name: str
    status: str
    created_at: datetime
    updated_at: datetime

    identity: IdentityIn | None = None
    personality: PersonalityIn | None = None
    behavior_rules: BehaviorRulesIn | None = None
    emotion_state: EmotionIn | None = None
    goals: list[GoalIn] = Field(default_factory=list)
    runtime_state: RuntimeStateOut | None = None
