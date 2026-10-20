## 1. Feature Overview（功能概述）

## 1.1 功能目标

本模块定义万象境互动小说平台中「故事世界创建与规则管理」功能规格。

系统核心实体之一 World（世界）表示一个可持续运行的 AI 故事世界，是所有 Character、Event、Memory 的根容器。

本模块负责回答：

> “这个故事世界是什么，它允许什么，它当前处于什么状态？”

一个完整 World 由以下五部分组成：

| 部分 | 英文标识 | 作用 |
| --- | --- | --- |
| 世界基本信息 | Meta | 定义世界名称、简介、类型 |
| 世界基础设定 | Setting | 定义不频繁变化的静态设定 |
| 世界规则 | Rules | 约束世界运行的边界 |
| 世界全局状态 | Global State | 保存动态变化的公共状态 |
| 世界时间线 | Timeline | 记录世界时间推进与重大事件 |

## 1.2 权威口径来源

本规格服从《万象境文档一致性冻结方案.md》（以下简称「冻结方案」）。

- 数据模型以冻结方案 §5、§6 为准；
- 世界实体字段来源于《万象境世界模型设计文档.md》§2.1；
- 本规格只定义「做什么」，落地设计见对应 plan（待补 `world.plan.md`）。

## 2. Scope Definition（范围定义）

## 2.1 In Scope（范围内）

## 2.1.1 世界基础信息配置

系统需要支持创建、读取、更新世界的基础信息。

包括：

- 世界名称；
- 世界简介；
- 世界类型（武侠 / 科幻 / 奇幻 / 历史等）；
- 故事主题。

## 2.1.2 世界规则配置

系统需要支持维护世界运行规则。

包括：

- 力量体系；
- 社会结构；
- 历史背景；
- 禁止事项。

## 2.1.3 世界状态管理

系统需要维护世界的动态公共状态。

包括：

- 当前时间；
- 主要地点；
- 势力状态；
- 重大事件记录。

## 2.1.4 世界快照管理

系统需要支持世界状态快照，用于回滚、分支与版本恢复。

对应表 `world_snapshots`（冻结方案 §6，与状态机 §7 为同一机制）。

## 2.2 Out Of Scope（范围外）

## 2.2.1 不负责角色定义

本模块不负责：

- 角色身份、人格、目标；
- 角色行为决策。

以上由角色子系统与 character_agent（角色 Agent）负责。

## 2.2.2 不负责剧情推进

本模块不负责：

- 章节生命周期流转；
- 事件创建与结算；
- 多结局判定。

以上由 story 子系统（见 `story.spec.md`）负责。

## 2.2.3 不负责多人协作权限（暂缓）

多用户共同维护世界的权限体系（需求规格 §3.6）作为独立 Feature，本规格暂不覆盖。

## 2.2.4 不负责世界离线自动演化（暂缓）

世界在用户离开后自主演化（需求规格 §3.7）作为独立 Feature，本规格暂不覆盖。

## 2.2.5 不负责模型推理实现

本模块只定义世界数据结构规格。

不定义：

- 使用哪个模型生成世界设定；
- Prompt 实现方式。

## 3. World 世界实体规格

## 3.1 实体定义

World 是整个 AI 小说世界的根实体。

负责描述：

- 世界基础设定；
- 世界规则；
- 当前时间状态；
- 地理环境；
- 社会体系；
- 全局变量。

所有 Character、Event、Memory 均属于某个 World。

## 3.2 数据结构

```
{
  "world_id": "world_001",

  "name": "神仙不渡",

  "description": "一个架空武侠世界",

  "genre": "wuxia",

  "setting": {},

  "rules": {},

  "global_state": {},

  "timeline": {},

  "created_at": "",

  "updated_at": ""
}
```

## 3.3 字段定义

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| world_id | uuid | 世界唯一标识 |
| name | varchar | 世界名称 |
| description | text | 世界简介 |
| genre | varchar | 世界类型 |
| setting | jsonb | 世界基础设定 |
| rules | jsonb | 世界规则 |
| global_state | jsonb | 当前全局状态 |
| timeline | jsonb | 世界时间线 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

## 3.4 数据表

数据库：

PostgreSQL

表：

```
worlds
```

（冻结方案 §6）

## 4. Setting 世界基础设定规格

## 4.1 模块定义

Setting 用于描述不会频繁变化的信息。

该模块回答：

> “这个世界的基本面貌是什么？”

## 4.2 字段

| 字段 | 说明 |
| --- | --- |
| era | 时代背景 |
| geography | 地理信息 |
| culture | 文化体系 |
| technology_level | 科技水平 |
| power_system | 力量体系 |

## 4.3 数据结构

```
{
  "era": "架空大唐",

  "geography": [
    "长安",
    "昆仑山",
    "北境"
  ],

  "culture": "东方武侠",

  "technology_level": "古代",

  "power_system": {
    "type": "武学",
    "level": 9
  }
}
```

## 4.4 Agent 决策作用

world_agent（世界 Agent）在事件发生前读取 Setting，用于判断：

- 事件发生的时代与地点是否成立；
- 事件涉及的力量是否超出体系上限。

## 5. Rules 世界规则规格

## 5.1 模块定义

Rules 定义世界运行限制。

该模块回答：

> “这个世界的边界在哪里？”

规则是世界一致性的硬约束，任何事件发生前必须通过规则校验。

## 5.2 规则类型

包括：

1. 物理规则；
2. 社会规则；
3. 力量规则；
4. 剧情限制规则。

## 5.3 数据结构

```
{
  "death_rule": "死亡角色无法复活",

  "magic_rule": "禁止使用现代科技",

  "social_rule": "皇权高于江湖"
}
```

## 5.4 校验作用（world_agent）

任何事件发生前：

必须检查：

- 是否违反世界规则；
- 是否违反角色设定；
- 是否破坏时间线。

校验失败：

事件取消。

## 6. Global State 世界全局状态规格

## 6.1 模块定义

Global State 保存动态变化的公共数据。

与 Setting 的区别：Setting 稳定，Global State 随剧情持续变化。

## 6.2 字段

| 字段 | 说明 |
| --- | --- |
| current_time | 当前时间 |
| current_location | 主要地点 |
| world_status | 世界状态 |
| faction_status | 势力状态 |

## 6.3 数据结构

```
{
  "current_year": 12,

  "current_season": "冬",

  "major_events": [
    "皇城政变"
  ],

  "world_tension": 70
}
```

## 6.4 Timeline 时间线

Timeline 记录世界时间推进与重大事件序列，用于：

- 事件时间正确性校验；
- 世界版本回溯。

## 6.5 存储策略

Global State 属于高频变化字段，以 Redis 为主、随快照定期落 PostgreSQL。

## 7. 世界快照与版本机制

## 7.1 world_snapshots

世界状态快照统一为一张表 `world_snapshots`。

本节与《万象境剧情状态机设计文档.md》§7 描述的是同一机制。

结构：

```
{
  "snapshot_id": "snap_001",

  "world_id": "world_001",

  "chapter_id": "chapter_001",

  "branch_id": "branch_001",

  "world_state": {},

  "characters": [],

  "events": [],

  "timestamp": ""
}
```

字段定义：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| snapshot_id | uuid | 快照ID |
| world_id | uuid | 所属世界 |
| chapter_id | uuid | 所属章节 |
| branch_id | uuid | 所属分支 |
| world_state | jsonb | 世界状态切片 |
| characters | jsonb | 角色状态切片 |
| events | jsonb | 事件切片 |
| timestamp | timestamp | 快照时间 |

## 7.2 快照生成时机

包括：

- 章节开始；
- 用户选择后；
- 重大事件结束；
- 章节结束。

## 7.3 快照用途

用于：

- 剧情回滚；
- 分支探索；
- 多结局生成；
- 版本恢复。

## 7.4 版本机制

每次重大事件后创建版本。

例如：

```
World v1.0

第一章结束

World v1.1

用户选择救沈月

World v1.2

进入隐藏剧情
```

## 8. Agent 决策作用（world_agent）

world_agent（世界 Agent）是世界的规则校验者与状态维护者。

职责：

- 为 story_agent（剧情 Agent）提供世界信息；
- 校验事件是否合法；
- 在 STORY_RESOLUTION 阶段更新世界状态。

流程：

```
事件候选

↓

读取 Rules / Setting

↓

校验

↓

通过 → 允许事件，更新 Global State

↓

不通过 → 事件取消
```

## 9. 数据一致性校验规则

## 9.1 世界规则校验

任何事件发生前：

必须检查：

- 是否违反世界规则；
- 是否违反角色设定；
- 是否破坏时间线。

## 9.2 状态一致性校验

保证：

- 世界状态前后一致；
- 事件时间正确；
- 快照可完整恢复。

## 10. 验收标准

## 10.1 世界创建验收

满足：

- 用户能够创建一个完整世界；
- 世界包含 Meta / Setting / Rules / Global State 四部分；
- 所有必填字段存在。

## 10.2 规则校验验收

满足：

- 违反世界规则的事件被拒绝；
- 校验结果可追溯（记录拒绝原因）。

## 10.3 状态管理验收

满足：

- 世界时间可推进；
- 重大事件可记录；
- Global State 可随剧情更新。

## 10.4 快照与回滚验收

满足：

1. 章节开始/结束可生成快照；
2. 可从任意快照恢复世界状态；
3. 恢复后世界、角色、事件状态一致。

## Feature 完成标准

当 world 模块满足：

- 世界四部分结构完整维护；
- world_agent 可基于 Rules 完成事件校验；
- 世界状态可长期保存与恢复；

即可认为「故事世界创建系统」规格实现完成。
