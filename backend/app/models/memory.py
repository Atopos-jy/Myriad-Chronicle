"""记忆实体：角色长期记忆。

三类记忆（短期 / 长期 / 核心事实）共用一张表，用 memory_type 区分：

- short_term  当前上下文，文档规划存 Redis
- long_term   重要经历，文档规划存向量库做语义检索
- core_fact   不可改变的信息，存 PostgreSQL

当前阶段尚未引入 Redis 与向量库，三类统一落 PostgreSQL，检索走
importance + 时间 + 关键词。等接入向量库后按 memory_type 分流即可，表结构不用改。
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.storage.pg import Base


class CharacterMemory(Base):
    """记忆表 character_memory。"""

    __tablename__ = "character_memory"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    character_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("characters.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    memory_type: Mapped[str] = mapped_column(
        String(20), nullable=False, default="long_term", index=True
    )
    content: Mapped[str] = mapped_column(Text, nullable=False, default="")
    # 0~100，越高越容易被检索命中
    importance: Mapped[int] = mapped_column(Integer, nullable=False, default=50)
    emotion_tag: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    # 事件系统尚未落地，先可空
    source_event: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    character: Mapped["Character"] = relationship()  # noqa: F821
