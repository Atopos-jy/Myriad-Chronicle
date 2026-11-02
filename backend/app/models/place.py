"""Place 实体：山河志的结构化地点。

只描述「在哪里」，不描述「谁在这里」「谁控制这里」：

- 在场角色由 `character_runtime_state.location` 与地点名对应，本表不存角色关系，
  避免与运行时状态形成两份真相；
- 势力格局是另一层语义（组织，而非空间），待角色身份具备阵营字段后再建模。
  这里不设 `type` 判别字段——地点就是地点，把势力塞进同一张表只会让
  「一个地方属于谁」和「一个地方在哪」混成一个字段。

层级用自引用 `parent_id` 表达（天下 → 州 → 城 → 宅），而不额外引入等级枚举。
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.storage.pg import Base


class Place(Base):
    """地点表 places：世界内的一个可指名的去处。"""

    __tablename__ = "places"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    world_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("worlds.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    # 上级地点（如「长安」属于「关中」）；删掉上级时下级保留，只是暂时脱离层级
    parent_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("places.id", ondelete="SET NULL"),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )
