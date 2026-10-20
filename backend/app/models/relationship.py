"""人物关系实体：有向关系与信任度。

原世界模型的 status.trust_level 按冻结方案 §5 归入此表，trust 取值 -100 ~ 100。
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.storage.pg import Base


class CharacterRelationship(Base):
    """关系表 character_relationships：角色之间的有向关系。

    有向：A→B 与 B→A 是两条独立记录，信任度不必对称。
    """

    __tablename__ = "character_relationships"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    world_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("worlds.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    from_character_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("characters.id", ondelete="CASCADE"), nullable=False
    )
    to_character_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("characters.id", ondelete="CASCADE"), nullable=False
    )
    # 盟友 / 敌对 / 师徒 / 血亲 等
    type: Mapped[str] = mapped_column(String(40), nullable=False, default="相识")
    trust: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    intimacy: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    summary: Mapped[str] = mapped_column(Text, nullable=False, default="")

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )

    # 两个外键都指向 characters，必须显式声明 foreign_keys 消歧
    from_character: Mapped["Character"] = relationship(  # noqa: F821
        foreign_keys=[from_character_id]
    )
    to_character: Mapped["Character"] = relationship(  # noqa: F821
        foreign_keys=[to_character_id]
    )
