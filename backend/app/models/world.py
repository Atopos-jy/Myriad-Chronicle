"""World 实体：故事世界的根，所有角色 / 事件 / 记忆都归属某个世界。

字段口径见《万象境文档一致性冻结方案》§6 与《万象境世界模型设计文档》§2.1。
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.storage.pg import Base


class World(Base):
    """世界表 worlds：基础设定 + 规则 + 全局状态。"""

    __tablename__ = "worlds"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    # 归属：可空是为了容纳加上本列之前已存在的历史数据，
    # 新建世界时由路由强制赋值为当前登录用户
    owner_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    # 世界类型：wuxia / scifi / fantasy / history
    genre: Mapped[str] = mapped_column(String(40), nullable=False, default="wuxia")

    # 不频繁变化的世界设定：era / geography / culture / technology_level / power_system
    setting: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    # 世界运行限制：death_rule / magic_rule / social_rule 等
    rules: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    # 动态变化数据：current_time / world_status / faction_status
    global_state: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    # 时间线：时间推进与重大事件序列，用于事件时间正确性校验与回溯（world.spec §6.4）
    timeline: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )

    owner: Mapped["User"] = relationship(back_populates="worlds")  # noqa: F821

    characters: Mapped[list["Character"]] = relationship(  # noqa: F821
        back_populates="world", cascade="all, delete-orphan", passive_deletes=True
    )
