"""剧情域实体：章节、事件、分支、快照、结局。

字段口径见《冻结方案》§6、《剧情状态机设计文档》§3 与 `story.spec.md` §5–§8。

设计取舍：
- `chapters.context` 是文档没列但必需的一列——状态机在 USER_CHOICE 等状态下
  要暂存待选选项、当前事件 ID 等中间数据，服务重启后必须能恢复，只能落库。
  单独开一列而不是塞进 summary，是为了让"过程数据"与"结论文本"职责分开。
- 分支 / 快照 / 结局本阶段只建表与最小写入，完整的分支隔离与结局判定留待后续。
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.storage.pg import Base


class Chapter(Base):
    """章节表 chapters：一章剧情对应状态机的一轮完整流转。"""

    __tablename__ = "chapters"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    world_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("worlds.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    # 分支系统尚未启用，先留空
    branch_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)

    # 列名沿用文档的 index；属性名避开 Python 内置
    chapter_index: Mapped[int] = mapped_column("index", Integer, nullable=False, default=1)
    title: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    # IDLE / EVENT_TRIGGER / CHARACTER_INTERACTION / USER_CHOICE / STORY_RESOLUTION / CHAPTER_END
    state: Mapped[str] = mapped_column(String(30), nullable=False, default="IDLE", index=True)

    # 状态机中间数据：current_event_id / pending_options / participants / choice 等
    context: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    summary: Mapped[str] = mapped_column(Text, nullable=False, default="")

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )


class StoryEvent(Base):
    """事件表 events：推动世界变化的核心单位。"""

    __tablename__ = "events"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    world_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("worlds.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    chapter_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("chapters.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    # story / character / world / user_choice
    type: Mapped[str] = mapped_column(String(30), nullable=False, default="story")

    trigger: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    participants: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    impact: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    result: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class StoryBranch(Base):
    """分支表 story_branches：用户干预产生的分叉点。"""

    __tablename__ = "story_branches"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    world_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("worlds.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    chapter_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("chapters.id", ondelete="CASCADE"),
        nullable=True,
    )
    parent_snapshot_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    choice: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    new_snapshot_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class WorldSnapshot(Base):
    """快照表 world_snapshots：世界 / 角色 / 事件的状态切片。"""

    __tablename__ = "world_snapshots"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    world_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("worlds.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    chapter_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    branch_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)

    world_state: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    characters: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    events: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)

    # 文档字段名是 timestamp，属性名用 created_at 与其余表保持一致
    created_at: Mapped[datetime] = mapped_column(
        "timestamp", DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class Ending(Base):
    """结局表 endings：条件匹配后的结局记录。"""

    __tablename__ = "endings"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    world_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("worlds.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    branch_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)

    conditions: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    result: Mapped[str] = mapped_column(Text, nullable=False, default="")

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

class ChapterNovel(Base):
    """文学成文与剧情结算分开保存，每章最多一份成文。"""

    __tablename__ = "chapter_novels"

    chapter_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("chapters.id", ondelete="CASCADE"), primary_key=True
    )
    content: Mapped[dict] = mapped_column(JSONB, nullable=False)
