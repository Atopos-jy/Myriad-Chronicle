"""业务库（PostgreSQL）：SQLAlchemy engine / 会话工厂 / 建表。

与 app.storage.db 职责不同，不要混用：
- app.storage.db  → Agno 的 Agent 会话存储（SQLite）
- 本模块          → 平台自身的世界 / 角色 / 关系持久层
"""

from collections.abc import Iterator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.settings import settings


class Base(DeclarativeBase):
    """ORM 模型基类：所有实体表继承此类，DDL 由 Base.metadata 统一生成。"""


# pool_pre_ping：容器重启后自动重连，避免拿到失效连接
engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True, future=True)

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_session() -> Iterator[Session]:
    """FastAPI 依赖注入：每个请求一个 Session，响应结束后关闭。"""
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


def init_db() -> None:
    """按 ORM 元数据建表（已存在的表跳过）。生产环境应替换为迁移工具。"""
    # 导入模型模块，使其注册到 Base.metadata
    from app.models import (  # noqa: F401
        character,
        memory,
        place,
        relationship,
        story,
        user,
        world,
    )

    Base.metadata.create_all(engine)
