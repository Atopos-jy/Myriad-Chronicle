"""剧情接口的请求与响应模型。

对应 `story.spec.md` §3（六状态）、§5（事件）、§6（分支）。
"""

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ChapterCreate(BaseModel):
    """创建章节。默认从 IDLE 开始。"""

    title: str = Field("", max_length=120)
    chapter_index: int = Field(1, ge=1)


class ChapterOut(BaseModel):
    """章节详情。context 是状态机中间数据，前端可用来渲染待选项。"""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    world_id: UUID
    chapter_index: int
    title: str
    state: str
    summary: str
    context: dict
    created_at: datetime
    updated_at: datetime


class StoryOption(BaseModel):
    """用户可选的行动选项。"""

    id: str
    label: str
    action: str


class EventOut(BaseModel):
    """事件详情。

    `result` 是自由结构：剧情事件里会带 `world_check`（规则校验结论）与
    `reactions`（参与角色的行动），审计事件里带校验失败的明细。
    """

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    world_id: UUID
    chapter_id: UUID | None
    type: str
    trigger: dict
    participants: list
    impact: dict
    result: dict
    created_at: datetime


class CharacterReactionOut(BaseModel):
    """角色对事件的一次反应（精简版，完整版见 CharacterActionOut）。"""

    character_id: UUID
    character_name: str
    action: str
    dialogue: str = ""
    reasoning: str = ""


class AdvanceRequest(BaseModel):
    """推进章节。

    event 只在 IDLE 阶段使用，用来描述这一章开场发生什么；
    缺省时用「第 N 章开始」占位，后续接入 story_agent 自动生成。
    """

    event: str | None = None
    participants: list[UUID] = Field(
        default_factory=list, description="参与角色；留空则取世界上全部活跃角色"
    )
    require_choice: bool = Field(
        True, description="是否在角色交互后停下来等用户选择"
    )


class AdvanceResult(BaseModel):
    """一次推进的结果。"""

    chapter: ChapterOut
    event: EventOut | None = None
    reactions: list[CharacterReactionOut] = Field(default_factory=list)
    options: list[StoryOption] = Field(default_factory=list)
    awaiting_choice: bool = False
    # 本次经过的迁移，形如 "IDLE→EVENT_TRIGGER"，便于前端展示流程
    transitions: list[str] = Field(default_factory=list)


class WorldStepRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    request_id: UUID
    kind: Literal["event", "oracle"] = "event"
    event: str = Field(min_length=1, max_length=2000)
    participants: list[UUID] = Field(default_factory=list)


class ChooseRequest(BaseModel):
    """提交用户选择。"""

    option_id: str = Field(..., min_length=1)


class ChooseResult(BaseModel):
    """选择的结果：章节进入 CHAPTER_END，并返回结算影响。"""

    chapter: ChapterOut
    choice: StoryOption
    effect: dict = Field(default_factory=dict)
    transitions: list[str] = Field(default_factory=list)

class WritingOutput(BaseModel):
    """写作 Agent 输出；与已提交的事实分别保存。"""

    model_config = ConfigDict(str_strip_whitespace=True)
    chapter_text: str = Field(min_length=1)
    summary: str = Field(min_length=1)
    unresolved_hooks: list[str]


class NovelSource(BaseModel):
    id: UUID
    description: str


class NovelOut(WritingOutput):
    sources: list[NovelSource]
