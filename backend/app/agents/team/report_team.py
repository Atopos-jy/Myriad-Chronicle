"""Agno Team 装配：Leader 拆解任务 → 分派成员 → 综合产出。

当前为空骨架：MEMBERS 为空列表。
在 app/agents/members/ 下写好子 Agent 后，把实例加进 MEMBERS 即可，
其余装配逻辑无需改动。
"""

from agno.team import Team

from app.agents.base import build_model
from app.storage.db import get_db

# 团队名：前端工作流画布据此把该节点判定为 Leader，避免两处字符串漂移
TEAM_NAME: str = "Myriad Team"

# 子 Agent 实例列表 —— 成员就绪后填充
MEMBERS: list = []


def build_team() -> Team:
    """构建多 Agent 协作团队。"""
    return Team(
        name=TEAM_NAME,
        model=build_model(),
        members=MEMBERS,
        instructions=(
            "你是团队负责人。先拆解用户需求，再分派给合适的成员，"
            "最后综合成员产出给出统一答复。"
        ),
        db=get_db(),
        markdown=True,
        show_members_responses=True,
        add_history_to_context=True,
    )
