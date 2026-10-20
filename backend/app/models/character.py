"""Character 实体：角色主表 + 五张状态子表（spec 七模块的持久层）。

字段口径见《万象境文档一致性冻结方案》§5（1 主表 + 8 子表）。
本模块覆盖其中 5 张子表；runtime_state 高频字段走 Redis、memory 归 Phase 2，
故此处不建表，避免建了不用。
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.storage.pg import Base


class Character(Base):
    """角色主表 characters：只存聚合根字段，七模块状态拆到子表。"""

    __tablename__ = "characters"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    world_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("worlds.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    # active / frozen / deleted
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="active")
    agent_config: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )

    world: Mapped["World"] = relationship(back_populates="characters")  # noqa: F821

    # 一对一子表：级联删除，角色没了状态也不该留
    identity: Mapped["CharacterIdentity"] = relationship(
        back_populates="character", cascade="all, delete-orphan", uselist=False
    )
    personality: Mapped["CharacterPersonality"] = relationship(
        back_populates="character", cascade="all, delete-orphan", uselist=False
    )
    behavior_rules: Mapped["CharacterBehaviorRules"] = relationship(
        back_populates="character", cascade="all, delete-orphan", uselist=False
    )
    emotion_state: Mapped["CharacterEmotionState"] = relationship(
        back_populates="character", cascade="all, delete-orphan", uselist=False
    )
    goals: Mapped[list["CharacterGoal"]] = relationship(
        back_populates="character", cascade="all, delete-orphan"
    )
    memories: Mapped[list["CharacterMemory"]] = relationship(  # noqa: F821
        back_populates="character", cascade="all, delete-orphan"
    )
    runtime_state: Mapped["CharacterRuntimeState"] = relationship(
        back_populates="character", cascade="all, delete-orphan", uselist=False
    )


class CharacterIdentity(Base):
    """身份表 character_identity：定义「这个角色是谁」，稳定信息。"""

    __tablename__ = "character_identity"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    character_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("characters.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    age: Mapped[int | None] = mapped_column(Integer)
    gender: Mapped[str] = mapped_column(String(20), nullable=False, default="")
    occupation: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    origin: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    background: Mapped[str] = mapped_column(Text, nullable=False, default="")
    public_identity: Mapped[str] = mapped_column(Text, nullable=False, default="")
    # 满足剧情条件后才可被其他 Agent 使用
    hidden_identity: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)

    character: Mapped[Character] = relationship(back_populates="identity")


class CharacterPersonality(Base):
    """人格表 character_personality：定义角色「想做什么」。"""

    __tablename__ = "character_personality"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    character_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("characters.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    traits: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    # 「values」是 SQL 保留字，SQLAlchemy 会在 DDL 中自动加引号
    values: Mapped[list] = mapped_column("values", JSONB, nullable=False, default=list)
    beliefs: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    fear: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    weakness: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)

    character: Mapped[Character] = relationship(back_populates="personality")


class CharacterBehaviorRules(Base):
    """行为规则表 character_behavior_rules：定义角色「允许做什么」。"""

    __tablename__ = "character_behavior_rules"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    character_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("characters.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    allow_rules: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    forbidden_rules: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    conditional_rules: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)

    character: Mapped[Character] = relationship(back_populates="behavior_rules")


class CharacterGoal(Base):
    """目标表 character_goals：type 区分长期 / 短期。

    隐藏目标（hidden_goal）按冻结方案 §5 归入长期目标，在 agent_config 之外用
    status 字段配合表达，不另设表。
    """

    __tablename__ = "character_goals"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    character_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("characters.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    # long / short
    type: Mapped[str] = mapped_column(String(10), nullable=False, default="long")
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    priority: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    progress: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="进行中")
    deadline: Mapped[str] = mapped_column(String(40), nullable=False, default="")

    character: Mapped[Character] = relationship(back_populates="goals")


class CharacterEmotionState(Base):
    """情绪表 character_emotion_state：当前心理状态，随事件变化。"""

    __tablename__ = "character_emotion_state"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    character_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("characters.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    primary_emotion: Mapped[str] = mapped_column(String(40), nullable=False, default="平静")
    intensity: Mapped[int] = mapped_column(Integer, nullable=False, default=50)
    cause: Mapped[str] = mapped_column(Text, nullable=False, default="")
    duration: Mapped[str] = mapped_column(String(20), nullable=False, default="")

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )

    character: Mapped[Character] = relationship(back_populates="emotion_state")


class CharacterRuntimeState(Base):
    """运行时状态表 character_runtime_state：高频变化字段。

    文档规划以 Redis 为主、随快照定期落 PostgreSQL。
    当前阶段未引入 Redis，直接落 PostgreSQL；接入后改成双写即可。
    """

    __tablename__ = "character_runtime_state"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    character_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("characters.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    health: Mapped[int] = mapped_column(Integer, nullable=False, default=100)
    location: Mapped[str] = mapped_column(String(80), nullable=False, default="")
    # 章节系统尚未落地，先可空
    current_chapter: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )

    character: Mapped[Character] = relationship(back_populates="runtime_state")
