## 1. 实施目标

本实施计划用于将《万象境互动小说平台系统规格说明书（SPEC）》中定义的自主 AI NPC 系统转换为可执行技术方案。

本阶段目标：

建立一套完整的角色 Agent（character_agent）状态系统，使 AI NPC 具备：

- 独立身份模型；
- 独立人格模型；
- 行为约束能力；
- 目标驱动能力；
- 情绪状态管理；
- 历史记忆能力；
- 基于角色状态进行自主决策的能力。

最终实现：

```
character_agent

        ↓

读取角色状态

        ↓

结合当前剧情事件

        ↓

检索历史记忆

        ↓

生成角色行动

        ↓

更新角色状态
```

## 2. 系统模块拆分

整个自主 AI NPC 系统拆分为以下模块：

```
npc-system

├── character-core
│
├── identity-module
│
├── personality-module
│
├── behavior-rule-module
│
├── goal-management-module
│
├── emotion-module
│
├── memory-module
│
├── character-agent-runtime
│
├── decision-engine
│
└── state-management
```

## 3. 项目目录规划

## 3.1 后端目录结构

```
backend/

├── app/

├── modules/

│   ├── user/            # 用户服务（注册 / 认证 / 权限）

│   ├── world/           # 世界服务（worlds / rules / world_snapshots）

│   ├── character/       # 角色核心（identity / personality / behavior_rules）

│   │   ├── domain/

│   │   ├── schemas/

│   │   ├── repository/

│   │   ├── service/

│   │   └── controller/

│   ├── goal/            # 目标管理

│   ├── emotion/         # 情绪状态

│   ├── relationship/    # 人物关系

│   ├── memory/          # 长期记忆

│   │   ├── extractor/

│   │   ├── retriever/

│   │   ├── storage/

│   │   └── service/

│   ├── story/           # 剧情服务

│   │   ├── state_machine/   # 剧情状态机（六状态）

│   │   ├── chapter/

│   │   ├── branch/

│   │   └── ending/

│   └── agent/           # Agent Runtime

│       ├── runtime/

│       ├── executor/

│       ├── context/

│       └── interface/

├── infrastructure/      # database / vector / cache / message / storage

└── api/

    └── v1/
```

## 4. 模块实施规划

## 4.1 Character Core角色核心模块

## 4.1.1 模块职责

Character Core 是 AI NPC 的核心管理模块。

负责：

- 创建角色；
- 聚合七大状态；
- 提供角色上下文；
- 管理角色生命周期。

## 4.1.2 文件路径

```
modules/character/
```

结构：

```
character/

├── domain/

│   ├── character_entity

│   ├── character_state

├── service/

│   ├── character_service

├── repository/

│   ├── character_repository

└── schemas/

    └── character_schema
```

## 4.1.3 数据模型

## character 主表

数据库：

PostgreSQL

表：

```
characters
```

字段：

| 字段       | 类型      | 说明     |
| ---------- | --------- | -------- |
| id         | uuid      | 角色ID   |
| world_id   | uuid      | 所属世界 |
| name       | varchar   | 角色名称 |
| status     | varchar   | 角色状态 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

## 4.2 Identity 人物身份模块

## 4.2.1 模块职责

保存角色基础身份信息。

## 文件路径

```
modules/character/domain/identity
```

## 数据表

表：

```
character_identity
```

字段：

| 字段            | 类型    | 说明     |
| --------------- | ------- | -------- |
| id              | uuid    | 主键     |
| character_id    | uuid    | 角色ID   |
| age             | int     | 年龄     |
| gender          | varchar | 性别     |
| occupation      | varchar | 职业     |
| origin          | varchar | 来源     |
| background      | text    | 背景     |
| public_identity | text    | 公开身份 |
| hidden_identity | jsonb   | 隐藏身份 |

## 示例数据

```
{
"name":"林寒",

"occupation":"江湖剑客",

"public_identity":
"普通剑客弟子",

"hidden_identity":
[
"前朝皇族后裔"
]
}
```

## 4.3 Personality人格模块

## 4.3.1 模块职责

负责维护：

- 性格；
- 价值观；
- 信念；
- 恐惧。

## 文件路径

```
modules/character/domain/personality
```

## 数据表

```
character_personality
```

字段：

| 字段         | 类型  | 说明     |
| ------------ | ----- | -------- |
| id           | uuid  | ID       |
| character_id | uuid  | 角色ID   |
| traits       | jsonb | 性格特征 |
| values       | jsonb | 价值观   |
| beliefs      | jsonb | 信念     |
| fear         | jsonb | 恐惧     |
| weakness     | jsonb | 弱点     |

## 4.4 Behavior Rule行为规则模块

## 模块职责

限制角色行为范围。

## 文件路径

```
modules/character/domain/rules
```

## 数据表

```
character_behavior_rules
```

字段：

| 字段              | 类型  | 说明     |
| ----------------- | ----- | -------- |
| id                | uuid  | ID       |
| character_id      | uuid  | 角色     |
| allow_rules       | jsonb | 允许行为 |
| forbidden_rules   | jsonb | 禁止行为 |
| conditional_rules | jsonb | 条件规则 |

## 4.5 Goal目标管理模块

## 模块职责

管理：

- 长期目标；
- 短期目标。

## 文件路径

```
modules/goal
```

## 数据表

```
character_goals
```

字段：

| 字段         | 类型    | 说明     |
| ------------ | ------- | -------- |
| id           | uuid    | 目标ID   |
| character_id | uuid    | 角色     |
| type         | varchar | 目标类型 |
| description  | text    | 目标内容 |
| priority     | int     | 优先级   |
| progress     | int     | 完成度   |
| status       | varchar | 状态     |

## 4.6 Emotion情绪模块

## 模块职责

维护角色当前心理状态。

## 文件路径

```
modules/emotion
```

## 数据表

```
character_emotion_state
```

字段：

| 字段            | 类型      | 说明     |
| --------------- | --------- | -------- |
| id              | uuid      | ID       |
| character_id    | uuid      | 角色     |
| primary_emotion | varchar   | 主要情绪 |
| intensity       | int       | 强度     |
| cause           | text      | 原因     |
| duration        | varchar   | 持续时间 |
| updated_at      | timestamp | 更新时间 |

## 4.7 Memory历史记忆模块

## 模块职责

负责：

- 记忆保存；
- 记忆检索；
- 记忆更新。

## 文件路径

```
modules/memory
```

## 数据存储设计

### PostgreSQL

保存结构信息。

表：

```
character_memory
```

字段：

| 字段         | 类型      | 说明     |
| ------------ | --------- | -------- |
| id           | uuid      | ID       |
| character_id | uuid      | 角色     |
| memory_type  | varchar   | 类型     |
| content      | text      | 内容     |
| importance   | int       | 重要度   |
| emotion_tag  | jsonb     | 情感标签 |
| source_event | uuid      | 来源事件 |
| created_at   | timestamp | 时间     |

### Vector Database

保存：

- embedding；
- 语义检索。

字段：

```
memory_vector

memory_id

embedding

metadata
```

## 4.8 Relationship 人物关系模块

## 模块职责

维护角色之间的有向关系与信任度（原世界模型 `status.trust_level` 归入此处）。

## 文件路径

```
modules/relationship
```

## 数据表

```
character_relationships
```

字段：

| 字段              | 类型      | 说明             |
| ----------------- | --------- | ---------------- |
| id                | uuid      | ID               |
| world_id          | uuid      | 所属世界         |
| from_character_id | uuid      | 关系主体         |
| to_character_id   | uuid      | 关系对象         |
| type              | varchar   | 关系类型         |
| trust             | int       | 信任度(-100~100) |
| intimacy          | int       | 亲密度           |
| summary           | text      | 关系摘要         |
| updated_at        | timestamp | 更新时间         |

## 4.9 Runtime State 运行时状态模块

## 模块职责

维护高频变化的角色字段（生命值、地点、当前章节）。

## 存储策略

以 Redis 为主、随快照定期落 PostgreSQL，不参与高频写库。

## 数据表

```
character_runtime_state
```

字段：

| 字段            | 类型      | 说明     |
| --------------- | --------- | -------- |
| character_id    | uuid      | 角色     |
| health          | int       | 生命值   |
| location        | varchar   | 当前地点 |
| current_chapter | uuid      | 当前章节 |
| updated_at      | timestamp | 更新时间 |

## 5. 角色 Agent Runtime（character_agent）实施

## 5.1 模块职责

负责运行角色 Agent。

## 文件路径

```
modules/agent/runtime
```

## 5.2 Agent接口定义

## character_agent 接口

输入：

```
{
"character_id":"",

"event":{},

"world_state":{},

"user_action":""
}
```

输出：

```
{
"action":"",

"emotion_change":{},

"goal_update":{},

"memory_write":[]
}
```

## 6. Agent调用链路设计

## 6.1 标准决策流程

```
story_agent（剧情 Agent）

↓

character_agent（角色 Agent）

↓

Character Context Builder

↓

加载：

Identity

Personality

Rules

Goals

Emotion

Memory

↓

Decision Engine

↓

生成行动

↓

State Update

↓

Memory Update
```

## 7. 模块依赖关系

依赖关系：

```
Character Core

    |

    ├── Identity

    ├── Personality

    ├── Behavior Rule

    ├── Goal

    ├── Emotion

    └── Memory

Agent Runtime

    |

    ↓

Decision Engine

Decision Engine

    |

    ↓

Story Engine
```

## 8. 状态更新规则

## 8.1 身份更新

默认：

不可修改。

只有特殊剧情事件允许。

例如：

身份揭露：

```
普通剑客

↓

皇族后裔
```

## 8.2 性格更新

允许缓慢变化。

例如：

长期背叛：

```
信任

↓

怀疑
```

## 8.3 目标更新

事件影响目标。

例如：

发现父亲线索：

长期目标进度提升。

## 8.4 情绪更新

每次重大事件：

生成情绪变化。

## 8.5 记忆更新

重要事件自动生成记忆。

## 9. 风险与约束

## 9.1 角色人格漂移风险

## 风险描述

长期调用模型可能导致：

角色逐渐不像初始设定。

## 约束方案

每次 Agent 决策必须加载：

- Personality；
- Behavior Rules。

## 9.2 记忆无限增长风险

## 风险

长期运行导致：

上下文过长。

## 约束

采用：

- 重要度评分；
- 自动摘要；
- 向量检索。

## 9.3 Agent成本风险

## 风险

每次剧情调用多个 Agent。

导致：

Token成本增加。

## 约束

采用：

- 分级调用；
- 缓存上下文；
- 低成本模型处理简单任务。

## 9.4 状态冲突风险

## 风险

多个事件同时修改角色。

## 约束

采用：

- 状态锁；
- 事件队列；
- 版本检查。

## 10. 实施阶段划分

## Phase 1：角色基础系统

完成：

- Character模型；
- Identity；
- Personality；
- Behavior Rule。

## Phase 2：角色状态系统

完成：

- Goal；
- Emotion；
- Memory。

## Phase 3：Agent运行

完成：

- 角色 Agent；
- Decision Engine；
- Context Builder。

## Phase 4：剧情接入

完成：

- 剧情 Agent 调用；
- Event驱动；
- 用户干预。

## 11. 完成验收标准

系统满足以下条件：

## 角色模型

- 支持创建完整 NPC；
- 七个状态模块全部存在。

## Agent能力

- 能读取角色状态；
- 能生成符合人格的行为。

## 记忆能力

- 能保存关键事件；
- 能影响后续行为。

## 成长能力

- 角色目标可变化；
- 情绪可变化；
- 人格可演进。

## 一致性

- 不出现明显人格冲突；
- 不违反行为规则；
- 不遗忘关键历史。

以上条件满足后，代表自主 AI NPC 系统模块实施完成。
