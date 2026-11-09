"""事件合法性校验：确定性预检 + world_agent 语义判定。

预检零成本，通过后才花一次模型调用。
被拒事件会落一条 type="rejected" 的记录，满足 world.spec §10.2 的可追溯要求。
校验器拿不出结论时抛 WorldCheckUnavailable（不是放行）：规则校验是硬约束，
未校验的事件不能以事实身份落库。
"""

import asyncio
import re

from agno.agent import Agent
from pydantic import JsonValue, TypeAdapter, ValidationError
from sqlalchemy.orm import Session

from app.agents.context.world_context import build_world_check_context
from app.agents.members.world_agent import build_world_agent
from app.api.schemas.world_check import EventCheckResult
from app.models.character import Character
from app.models.story import StoryEvent
from app.models.world import World

_agent: Agent | None = None
_JSON_VALUE = TypeAdapter(JsonValue)
_JSON_OBJECT = TypeAdapter(dict[str, JsonValue])


class EventRejected(RuntimeError):
    """事件被世界规则拒绝。result 里带具体违规项，供路由映射成 409。"""

    def __init__(self, result: EventCheckResult) -> None:
        self.result = result
        super().__init__(result.reason or "事件不符合世界规则")


class WorldCheckUnavailable(RuntimeError):
    """校验器未能给出结论（模型异常、空输出、输出不合契约）。

    world.spec §5.1/§5.4 把规则校验定为硬约束：没有结论就不能放行，
    否则未校验的事件会以事实身份进入天机录，事后无法与真正通过校验的事件区分。
    由路由映射成 503，调用方可重试。
    """

    def __init__(self, result: EventCheckResult) -> None:
        self.result = result
        super().__init__(result.reason or "世界规则校验暂不可用")


def get_world_agent() -> Agent:
    """懒加载单例。"""
    global _agent
    if _agent is None:
        _agent = build_world_agent()
    return _agent

def _precheck(
    world: World, event_text: str, characters: list[Character]
) -> EventCheckResult | None:
    """零成本预检，返回 None 表示通过。"""
    if not event_text.strip():
        return EventCheckResult(
            allowed=False,
            violations=["事件描述不能为空"],
            reason="没有可校验的事件内容",
            checked_by="precheck",
        )
    if not characters:
        return EventCheckResult(
            allowed=False,
            violations=["没有参与角色"],
            reason="事件缺少参与者，无法确定发生主体",
            checked_by="precheck",
        )
    inactive = [c.name for c in characters if c.status != "active"]
    if inactive:
        return EventCheckResult(
            allowed=False,
            violations=[f"角色非活跃状态：{'、'.join(inactive)}"],
            reason="非活跃角色不能参与事件",
            checked_by="precheck",
        )
    return None

def _extract_json(text: str) -> dict[str, JsonValue]:
    """剥围栏 + 抓最外层花括号，和 character_act_service 同样的兜底策略。"""
    cleaned = text.strip()
    fenced = re.search(r"```(?:json)?\s*(.*?)```", cleaned, re.S)
    if fenced:
        cleaned = fenced.group(1).strip()

    try:
        parsed = _JSON_VALUE.validate_json(cleaned)
    except ValidationError:
        match = re.search(r"\{.*\}", cleaned, re.S)
        if not match:
            raise ValueError("校验器输出不是 JSON 对象")
        return _JSON_OBJECT.validate_json(match.group(0))
    # 合法 JSON 的根类型也必须正确，不能从数组里截取一个对象充当判定。
    return _JSON_OBJECT.validate_python(parsed)


def _record_rejection(
    session: Session, world: World, event_text: str, result: EventCheckResult
) -> None:
    """把被拒事件落库，便于事后追溯。

    独立 Session 提交：既不受调用方 rollback 影响，
    也不会把章节 Session 中尚未提交的变更一起提交。
    """
    with Session(bind=session.get_bind().engine) as audit_session:
        audit_session.add(
            StoryEvent(
                world_id=world.id,
                type="rejected",
                trigger={"description": event_text},
                participants=[],
                impact={},
                result=result.model_dump(mode="json"),
            )
        )
        audit_session.commit()


async def check_event(
    session: Session,
    world: World,
    event_text: str,
    characters: list[Character],
) -> EventCheckResult:
    """校验事件；不成立则抛 EventRejected。"""
    pre = _precheck(world, event_text, characters)
    if pre is not None:
        _record_rejection(session, world, event_text, pre)
        raise EventRejected(pre)

    prompt = build_world_check_context(world, event_text, characters)
    try:
        response = await asyncio.to_thread(get_world_agent().run, prompt)
    except Exception as exc:
        raise WorldCheckUnavailable(
            EventCheckResult(
                allowed=False,
                reason="世界规则校验暂不可用，事件未写入",
                checked_by="fallback",
            )
        ) from exc

    content = getattr(response, "content", None)
    if not isinstance(content, str) or not content.strip():
        raise WorldCheckUnavailable(
            EventCheckResult(
                allowed=False,
                reason="世界规则校验未返回结论，事件未写入",
                checked_by="fallback",
            )
        )

    try:
        data = _extract_json(content)
        # 不用 bool(...) 强制转换；字符串 "false"、缺字段与非法类型都是校验器故障。
        result = EventCheckResult.model_validate({**data, "checked_by": "world_agent"})
    except (ValueError, TypeError) as exc:
        raise WorldCheckUnavailable(
            EventCheckResult(
                allowed=False,
                reason="世界规则校验输出不合法，事件未写入",
                checked_by="fallback",
            )
        ) from exc
    if not result.allowed:
        _record_rejection(session, world, event_text, result)
        raise EventRejected(result)
    return result
