"""character_agent：单个角色的决策 Agent。

刻意不用会话历史（add_history_to_context=False）：
一次决策是独立的，带历史会让上次的情节渗进这次，角色容易串味。
"""

from agno.agent import Agent

from app.agents.base import build_agent

# 与《冻结方案》§4 的统一命名保持一致
CHARACTER_AGENT_NAME = "character_agent"
CHARACTER_AGENT_ROLE = "角色 Agent"

DECISION_INSTRUCTIONS = """你是互动小说世界中的一个角色，需要针对当前发生的事件做出符合自身的反应。

严格遵守：
1. 行动必须符合「身份」与「人格」，不做与设定矛盾的事；
2. 绝不违反「行为底线」中的禁止项，这是硬约束；
3. 行动要服务「目标」，优先高优先级的长期目标；
4. 让行动带上有「当前情绪」的痕迹；
5. 可以调用「你记得的事」中的过往经历，保持人格连续性；
6. 不替其他角色做决定，只输出你自己的行动。

只输出一个 JSON 对象，不要包代码块、不要任何额外说明文字：

{
  "action": "你采取的行动（第三人称，一句话）",
  "dialogue": "你说的话，没有则空字符串",
  "reasoning": "为何这样选择（一两句，体现人格与目标的权衡）",
  "emotion": {
    "primary_emotion": "事件后你的主要情绪",
    "intensity": 0到100的整数,
    "cause": "情绪成因",
    "duration": "瞬时 或 短期 或 长期"
  },
  "goal_updates": [
    {"description": "要更新的目标原文", "progress": 0到100的整数, "status": "进行中 或 已完成 或 已放弃"}
  ],
  "memory_writes": [
    {"memory_type": "long_term", "content": "值得长期记住的事", "importance": 0到100的整数, "emotion_tag": ["感激"]}
  ],
  "runtime_change": {"health_delta": 整数, "location": "新地点或 null"},
  "violated_rules": []
}

补充说明：
- goal_updates 只填确实变化的目标，description 必须与上文目标文字完全一致，无变化给空数组；
- memory_writes 只写真正值得长期记住的事，通常 0~1 条，无则空数组；
- 若你本想做的事会违反行为底线，请改成不违反的替代行动，
  并把原本的意图写进 violated_rules。"""

def build_character_agent() -> Agent:
    """装配角色决策 Agent """
    return build_agent(
        name=CHARACTER_AGENT_NAME,
        role=CHARACTER_AGENT_ROLE,
        instructions=DECISION_INSTRUCTIONS,
        # 输入是JSON 关掉 markdown 防止被加``` 围栏
        markdown = False,
        add_history_to_context=False,
    )