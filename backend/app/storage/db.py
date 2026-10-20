"""会话存储工厂：统一提供 Agno 的 SqliteDb 实例。

Agent 与 Team 共用同一个 db，会话历史才会落在同一处、互相可见。
"""

from agno.db.sqlite import SqliteDb

from app.core.settings import settings

_db: SqliteDb | None = None


def get_db() -> SqliteDb:
    """返回单例 SqliteDb（懒加载，进程内复用）。"""
    global _db
    if _db is None:
        _db = SqliteDb(db_file=settings.CONVERSATION_DB)
    return _db
