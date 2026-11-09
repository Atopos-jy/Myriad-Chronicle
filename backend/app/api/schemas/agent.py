"""角色行动的请求与响应模型，与 character_agent 的 JSON 输出契约一一对应。

字段名必须与两处保持一致，改这里要同步改：
- backend/app/agents/members/character_agent.py 的 DECISION_INSTRUCTIONS
- frontend/src/types/domain.ts 的 CharacterAction
"""

from uuid import UUID

from pydantic import BaseModel, Field


class CharacterActRequest(BaseModel):
    """让角色针对一个事件做决策。"""

    event: str = Field(..., min_length=1, max_length=2000, description="当前发生的事件")
    request_id: UUID | None = Field(None, description="重试时复用的请求标识")


class EmotionChange(BaseModel):
    """事件后的情绪变化。"""

    primary_emotion: str = "平静"
    intensity: int = Field(50, ge=0, le=100)
    cause: str = ""
    duration: str = ""


class GoalUpdate(BaseModel):
    """按 description 精确匹配已有目标后更新。"""

    description: str
    progress: int | None = Field(None, ge=0, le=100)
    status: str | None = None


class MemoryWrite(BaseModel):
    """本次决策新增长期记忆。"""

    memory_type: str = "long_term"
    content: str = Field(..., min_length=1)
    # 与 character_memory.importance 的 0~100 口径对齐
    importance: int = Field(50, ge=0, le=100)
    emotion_tag: list[str] = Field(default_factory=list)


class RuntimeChange(BaseModel):
    """运行时状态变化：生命值用增量，地点用覆盖。"""

    health_delta: int = 0
    location: str | None = None


class CharacterActionOut(BaseModel):
    """角色决策结果。"""

    character_id: UUID
    character_name: str

    action: str
    dialogue: str = ""
    reasoning: str = ""

    emotion: EmotionChange | None = None
    goal_updates: list[GoalUpdate] = Field(default_factory=list)
    memory_writes: list[MemoryWrite] = Field(default_factory=list)
    runtime_change: RuntimeChange | None = None

    # 最终提议仍违反的行为底线；非空时拒绝写回
    violated_rules: list[str] = Field(default_factory=list)
    # 落库统计，便于前端提示「已更新 N 项」
    applied: dict = Field(default_factory=dict)
