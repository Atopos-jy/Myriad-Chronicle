"""Place 实体：山河志的结构化地点。

只描述「在哪里」，不描述「谁在这里」「谁控制这里」：

- 在场角色由 `character_runtime_state.location` 与地点名对应，本表不存角色关系，
  避免与运行时状态形成两份真相；
- 势力格局是另一层语义（组织，而非空间），待角色身份具备阵营字段后再建模。
  这里不设「地点/势力」判别字段——地点就是地点，把势力塞进同一张表只会让
  「一个地方属于谁」和「一个地方在哪」混成一个字段。

`kind` 只描述地点的地理形态（区域 / 城镇 / 山川 / 渡口 / 遗迹），用于选择图标与筛选，
不参与任何业务分支，因此与「地点/势力」那种实体判别是两件事。

层级用自引用 `parent_id` 表达（天下 → 州 → 城 → 宅），而不额外引入等级枚举。
坐标是归一化的世界画布位置（0..1），与浏览器像素和画布宽高比无关；
未放置的地点坐标为空，由主神在画布上手动落点，不做自动排布——自动落位会让
已有地点的相对位置随新增而漂移。
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.storage.pg import Base

#: 地理形态。顺序即筛选器展示顺序，只影响图标与文案。
PLACE_KINDS = ("region", "city", "town", "mountain", "water", "site")
DEFAULT_PLACE_KIND = "site"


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
    # 地理形态，取值见 PLACE_KINDS；只为渲染服务
    kind: Mapped[str] = mapped_column(
        String(20), nullable=False, default=DEFAULT_PLACE_KIND
    )
    # 上级地点（如「长安」属于「关中」）；删掉上级时下级保留，只是暂时脱离层级
    parent_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("places.id", ondelete="SET NULL"),
        nullable=True,
    )
    # 归一化画布坐标：0..1，与屏幕像素无关；未放置时为 NULL
    position_x: Mapped[float | None] = mapped_column(Float, nullable=True)
    position_y: Mapped[float | None] = mapped_column(Float, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )

