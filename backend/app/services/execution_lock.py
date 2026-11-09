"""按世界隔离执行请求；事务结束自动释放，不对世界行加外键冲突锁。"""

from hashlib import blake2b
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session


class WorldExecutionBusy(RuntimeError):
    """同世界已有执行请求，由 API 映射为可重试的 409。"""


def acquire_world_execution(session: Session, world_id: UUID) -> None:
    """跨进程非阻塞互斥，覆盖行动／章节推进／选择的整个数据库事务。

    使用 advisory 事务锁，独立审计插入对 worlds 的外键检查不受影响。
    UUID 映射到有符号 bigint；哈希碰撞至多让两个世界暂时串行，不会放开互斥。
    """
    digest = blake2b(b"myriad:world:" + world_id.bytes, digest_size=8).digest()
    key = int.from_bytes(digest, byteorder="big", signed=True)
    if not session.scalar(select(func.pg_try_advisory_xact_lock(key))):
        raise WorldExecutionBusy("该世界正在执行其他操作，请稍后重试")


def lock_world_edit(session: Session, world_id: UUID) -> None:
    """编辑与 Agent 执行共用事务锁，锁冲突时保持现有 HTTP 响应格式。"""
    try:
        acquire_world_execution(session, world_id)
    except WorldExecutionBusy as exc:
        session.rollback()
        raise HTTPException(status_code=409, detail=str(exc)) from exc
