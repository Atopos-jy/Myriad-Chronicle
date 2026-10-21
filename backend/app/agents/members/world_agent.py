"""world_agent：世界规则校验者。

只做一件事：判断事件是否违反世界设定与规则。
不生成事件、不修改世界状态——那是 story_agent 与结算阶段的职责。
"""

from agno.agent import Agent

from app.agents.base import build_agent

WORLD_AGENT_NAME = "world_agent"
WORLD_AGENT_ROLE = "世界 Agent"

VALIDATE_INSTRUCTIONS = """你是故事世界的规则守护者，判断一个事件能否在该世界成立。

判断依据，按优先级：
1. 世界规则（rules）—— 最高优先级，违反任意一条即不通过；
2. 基础设定 —— 事件的时代、地点、科技水平、力量上限是否成立；
3. 全局状态 —— 是否与当前世界状态矛盾。

判定原则：
- 只判断「这件事在该世界是否可能发生」，不评价它是否精彩；
- 规则是自然语言，按常识理解意图，不做字面抠字；
- 信息不足时倾向放行，避免过度拦截正常剧情；
- 不因「某个角色做不到」而拒绝——那属于角色能力范畴，不在本次判断内。
- 时间线结构尚未统一，本次不校验事件时间先后；不根据 global_state 的时间字段拒绝事件。

只输出一个 JSON 对象，不要包代码块、不要额外文字：

{
  "allowed": true 或 false,
  "violations": ["违反的具体规则或设定；allowed 为 true 时给空数组"],
  "reason": "一句话说明判定理由"
}

拒绝时 violations 必须具体到规则名与冲突点，例如：
"违反 magic_rule：事件中出现火器，与「禁止使用现代科技」冲突"
"""


def build_world_agent() -> Agent:
    """装配世界校验 Agent。"""
    return build_agent(
        name=WORLD_AGENT_NAME,
        role=WORLD_AGENT_ROLE,
        instructions=VALIDATE_INSTRUCTIONS,
        markdown=False,
        add_history_to_context=False,
    )
