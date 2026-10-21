"""世界校验上下文：只读世界设定、规则与参与角色。"""

from pydantic import JsonValue

from app.models.character import Character
from app.models.world import World

def _kv(data: dict[str, JsonValue] | None, empty: str = "（未设定）") -> str:
    """自由键值转换为提示词列表。"""
    if not data:
        return empty
    return "\n".join(f"- {k}: {v}" for k, v in data.items())

def build_world_check_context(
    world: World,
    event_text: str,
    characters: list[Character],
) -> str:
    """规则在前、事件在后；尚未统一的时间线不参与本次校验。"""

    setting = world.setting or {}
    power = setting.get("power_system") or {}
    geography = setting.get("geography") or []

    cast_lines = []
    for c in characters:
        identity = c.identity
        runtime = c.runtime_state
        occupation = identity.occupation if identity else "身份未知"
        location = runtime.location if runtime and runtime.location else "位置未知"
        cast_lines.append(f"{c.name} ({occupation}) 当前在 {location}")
    cast_text = "\n".join(cast_lines) if cast_lines else "(无)"

    return f"""# 世界
名称：{world.name}
简介：{world.description}
类型：{world.genre}

## 基础设定
- 时代背景：{setting.get("era") or "未设定"}
- 文化体系：{setting.get("culture") or "未设定"}
- 科技水平：{setting.get("technology_level") or "未设定"}
- 力量体系：{power.get("type") or "无"}（上限 {power.get("level") or "未知"} 级）
- 地理范围：{"、".join(geography) if geography else "未设定"}

## 世界规则（事件不得违反）
{_kv(world.rules)}

## 当前全局状态
{_kv(world.global_state)}

# 参与角色
{cast_text}

# 待校验事件
{event_text}
"""
