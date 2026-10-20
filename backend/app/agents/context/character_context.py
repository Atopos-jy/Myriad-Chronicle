"""角色上下文构建：把七模块状态 + 世界设定 + 相关记忆组装成提示词。

纯函数，只读不写，便于单测。
"""

from app.models.character import Character
from app.models.memory import CharacterMemory

# 单次决策最多带多少条记忆，避免上下文无限膨胀
MAX_MEMORIES = 20


def _list(items: list | None, empty: str = "(未设定)") -> str:
    """列表 ➡ markdown 列表；空则给占位符，避免提示词出现空洞。"""
    if not items:
        return empty
    return "\n".join(f"- {item}" for item in items)

def _kv(data: dict | None, empty: str = "(未设定)") -> str:
    """自由键值 ➡ markdown 列表。"""
    if not data:
        return empty
    return "\n".join(f"- {k}: {v}" for k, v in data.items())


def build_character_context(
    character: Character,
    memories: list[CharacterMemory],
    *,
    world_name: str,
    world_setting: dict,
    world_rules: dict,
    event: str,
) -> str:
    """组装角色决策所需的完整上下文。

    分节顺序刻意与文档一致：先身份、再人格、再底线，
    底线放在目标与情绪之前，让模型先看到硬约束。
    """

    identity = character.identity
    personality = character.personality
    rules = character.behavior_rules
    emotion = character.emotion_state
    runtime = character.runtime_state

    long_goals = [g for g in character.goals if g.type == "long"]
    short_goals = [g for g in character.goals if g.type == "short"]

    memory_text = (
        "\n".join(
            f"- [重要度 { m.importance}] {m.content}"
            + (f" (情感: {'、'.join(m.emotion_tag)})" if m.emotion_tag else "")
            for m in memories
        )
        or "(没有相关记忆)"
    )
    return f"""# 世界

名称: {world_name}
设定: 
{_kv(world_setting)}
规则：
{_kv(world_rules)}

# 你的身份(Identity)
姓名：{identity.name if identity else character.name}
年龄: {identity.age if identity else "未知"}
性别: {identity.gender if identity else ""}
职业: {identity.occupation if identity else ""}
出身：{identity.origin if identity else ""}
背景: {identity.background if identity else ""}
公开身份: {identity.public_identity if identity else ""}
隐藏身份: {"、".join(identity.hidden_identity) if identity and identity.hidden_identity else "(无)"}

# 你的人格（Personality）
性格特征：
{_list(personality.traits if personality else None)}
价值观：
{_list(personality.values if personality else None)}
信念：
{_list(personality.beliefs if personality else None)}
恐惧：
{_list(personality.fear if personality else None)}
弱点：
{_list(personality.weakness if personality else None)}

# 你的行为底线（Behavior Rules）—— 绝对不可违反
允许：
{_list(rules.allow_rules if rules else None)}
禁止：
{_list(rules.forbidden_rules if rules else None)}
条件规则：
{_list(
    [f"{c.get('condition')} → {c.get('action')}" for c in (rules.conditional_rules if rules else [])]
)}

# 你的目标（Goals）
长期目标：
{_list([f"{g.description}（进度 {g.progress}%，{g.status}）" for g in long_goals])}
短期目标：
{_list([f"{g.description}（期限 {g.deadline or '未定'}）" for g in short_goals])}

# 你此刻的情绪（Emotion）
主要情绪：{emotion.primary_emotion if emotion else "平静"}
强度：{emotion.intensity if emotion else 50}
成因：{emotion.cause if emotion else ""}

# 你的身体与处境（Runtime）
生命值：{runtime.health if runtime else 100}
所在地点：{runtime.location if runtime else ""}

# 你记得的事（Memory，按重要度降序）
{memory_text}

# 当前发生的事件
{event}
"""