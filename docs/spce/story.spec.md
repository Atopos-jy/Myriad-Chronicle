## 1. Feature Overview（功能概述）

## 1.1 功能目标

本模块定义万象境互动小说平台中「剧情推进与多结局」功能规格。

区别于传统线性小说，剧情不是预先固定完成的文本，而是由 story_agent（剧情 Agent）、world_agent（世界 Agent）、character_agent（角色 Agent）、memory_agent（记忆 Agent）、writing_agent（写作 Agent）与用户行为共同推动形成的动态流程。

本模块负责回答：

> “一章剧情如何从开始走到结束，用户如何干预，以及故事如何走向不同结局？”

## 1.2 权威口径来源

本规格服从《万象境文档一致性冻结方案.md》（以下简称「冻结方案」）。

- 剧情流程以《万象境剧情状态机设计文档.md》为准；
- Event 实体以《万象境世界模型设计文档.md》§2.3 为准；
- 数据模型以冻结方案 §5、§6 为准；
- 本规格只定义「做什么」，落地设计见 `plan.md` §3.1 的 `modules/story`。

## 2. Scope Definition（范围定义）

## 2.1 In Scope（范围内）

## 2.1.1 章节生命周期管理

系统需要管理一章小说从开始到结束的完整状态流转。

## 2.1.2 事件驱动

系统需要通过 Event 推动世界变化。

## 2.1.3 用户干预与分支

系统需要支持用户通过选择或自由输入影响剧情，并创建独立分支。

## 2.1.4 多结局判定

系统需要根据世界状态、角色状态与关键事件生成不同结局。

## 2.1.5 快照与断点续演

系统需要支持剧情回滚与中断恢复。

## 2.2 Out Of Scope（范围外）

## 2.2.1 不负责角色行为决策

角色如何行动由 character_agent（角色 Agent）负责。

本模块只负责在正确时机调用角色 Agent。

## 2.2.2 不负责世界规则定义

世界规则内容由 world 模块定义，本模块只调用其校验能力。

## 2.2.3 不负责最终文本生成

章节文本由 writing_agent（写作 Agent）负责。

本模块只提供结构化剧情结果（事件、行为、状态变化），不生成文学文本。

## 2.2.4 不负责模型推理实现

本模块只定义剧情流程规格，不定义 Prompt 与推理链实现。

## 3. 章节生命周期六状态规格

## 3.1 状态总览

一个章节剧情生命周期如下：

```
待机状态（IDLE）

↓

事件触发状态（EVENT_TRIGGER）

↓

角色交互状态（CHARACTER_INTERACTION）

↓

用户选择状态（USER_CHOICE）

↓

剧情结算状态（STORY_RESOLUTION）

↓

章节收尾状态（CHAPTER_END）

↓

下一章节待机（IDLE）
```

## 3.2 IDLE（剧情待机状态）

### 状态说明

表示当前章节尚未开始执行剧情流程。

系统等待：

- 用户进入章节；
- 世界时间推进；
- 自动事件触发。

### 状态数据

```
{
  "state": "IDLE",

  "chapter_id": "chapter_001",

  "waiting_for": "user"
}
```

### 触发条件

满足任意条件：

- 用户点击开始章节；
- 世界时间达到事件触发点；
- NPC 自主行为触发剧情。

## 3.3 EVENT_TRIGGER（事件触发状态）

### 状态说明

负责创建当前剧情事件。

例如：

```
夜晚。
林寒进入长安城。

触发：
刺杀事件。
```

### 状态职责

调用：

- story_agent（剧情 Agent）；
- world_agent（世界 Agent）。

生成：

- 当前事件；
- 事件目标；
- 参与角色。

### 状态数据

```
{
  "state": "EVENT_TRIGGER",

  "event_id": "event_001",

  "event_type": "story"
}
```

### 输出结果

生成 Event 对象。

例如：

```
{
  "name": "长安刺杀事件",

  "participants": [
    "林寒",
    "沈月"
  ]
}
```

## 3.4 CHARACTER_INTERACTION（角色交互状态）

### 状态说明

表示剧情进入角色行动阶段。

角色 Agent 根据人格、目标、记忆进行决策。

### 状态职责

调用：

- character_agent（角色 Agent）；
- memory_agent（记忆 Agent）。

### 状态流程

```
事件发生

↓

查询角色记忆

↓

角色分析

↓

生成行动
```

### 状态数据

```
{
  "state": "CHARACTER_INTERACTION",

  "active_characters": [
    "林寒",
    "沈月"
  ]
}
```

### 输出

角色行为：

例如：

```
{
  "character": "林寒",

  "action": "保护沈月"
}
```

## 3.5 USER_CHOICE（用户选择状态）

### 状态说明

剧情进入需要用户介入的关键节点。

### 触发场景

例如：

```
刺客出现。

选择：

A 帮助沈月

B 追击刺客

C 离开现场
```

### 状态数据

```
{
  "state": "USER_CHOICE",

  "options": [
    {
      "id": "A",
      "action": "help"
    }
  ]
}
```

### 迁移

用户选择后进入 STORY_RESOLUTION。

## 3.6 STORY_RESOLUTION（剧情结算状态）

### 状态说明

根据事件结果、用户选择、角色行为，计算新的世界状态。

### 状态职责

更新：

- World；
- Character；
- Relationship；
- Memory。

### 示例

用户选择：

帮助沈月。

结果：

```
{
  "world_change": {},

  "character_change": {
    "沈月": {
      "trust": "+20"
    }
  }
}
```

## 3.7 CHAPTER_END（章节收尾状态）

### 状态说明

表示当前章节完成。

### 执行任务

生成：

- 章节总结；
- 未解决伏笔；
- 下一章节入口。

### 状态数据

```
{
  "state": "CHAPTER_END",

  "chapter_result": {}
}
```

## 4. 状态迁移规则与守卫条件

## 4.1 状态迁移总表

| 当前状态 | 目标状态 | 触发条件 |
| --- | --- | --- |
| IDLE | EVENT_TRIGGER | 章节开始 |
| EVENT_TRIGGER | CHARACTER_INTERACTION | 事件创建成功 |
| CHARACTER_INTERACTION | USER_CHOICE | 存在关键决策点 |
| CHARACTER_INTERACTION | STORY_RESOLUTION | 无需用户参与 |
| USER_CHOICE | STORY_RESOLUTION | 用户提交选择 |
| STORY_RESOLUTION | CHAPTER_END | 状态更新完成 |
| CHAPTER_END | IDLE | 进入下一章节 |

## 4.2 守卫条件（Guard）

状态迁移必须通过守卫条件。

### EVENT_TRIGGER 守卫

检查：

- 世界规则是否允许；
- 时间是否正确；
- 地点是否存在。

失败：

事件取消。

### CHARACTER_INTERACTION 守卫

检查：

- 角色是否存在；
- 人格是否允许该行为；
- 记忆是否冲突。

### USER_CHOICE 守卫

检查：

- 用户选择是否合法；
- 是否满足剧情条件。

### STORY_RESOLUTION 守卫

检查：

- 状态修改是否冲突；
- 是否违反世界规则。

## 5. Event 事件规格

## 5.1 模块定义

Event 表示世界中发生的事件，是推动世界变化的核心单位。

事件可能由：

- 剧情 Agent 创建；
- 用户触发；
- NPC 行为产生。

## 5.2 数据结构

```
{
  "event_id": "event_001",

  "world_id": "world_001",

  "type": "story",

  "trigger": {},

  "participants": [],

  "impact": {},

  "result": {}
}
```

## 5.3 字段定义

| 字段 | 说明 |
| --- | --- |
| event_id | 事件ID |
| world_id | 所属世界 |
| type | 事件类型 |
| trigger | 触发条件 |
| participants | 参与角色 |
| impact | 影响范围 |
| result | 事件结果 |

## 5.4 事件类型

包括：

1. 剧情事件：推动主线发展；
2. 角色事件：角色个人经历；
3. 世界事件：影响整个世界；
4. 用户事件：用户行为导致。

例如：

```
{
  "type": "user_choice"
}
```

## 5.5 事件影响模型

事件发生后，需要更新：

- 世界状态；
- 角色状态；
- 角色关系；
- 记忆系统。

例如：

刺杀事件：

```
{
  "character_change": {
    "林寒": {
      "emotion": "愤怒"
    }
  },

  "relationship_change": {
    "林寒-沈月": "+10 trust"
  }
}
```

## 5.6 事件生命周期

由状态机驱动：

```
创建事件

↓

执行事件

↓

结算事件

↓

归档事件
```

## 5.7 数据表

```
events
```

（冻结方案 §6）

## 6. 用户干预与分支规格

## 6.1 用户干预类型

### 类型一：明确选择

例如：

选择 A/B/C。

系统直接创建分支。

### 类型二：自由输入

例如：

用户：

“我想偷偷调查幕后黑手。”

处理：

```
用户文本

↓

意图解析

↓

剧情 Agent 判断

↓

生成可能事件

↓

进入剧情流程
```

## 6.2 分支创建机制

每次用户干预：

生成新的 Story Branch，存入 `story_branches` 表。

结构：

```
{
  "branch_id": "branch_001",

  "world_id": "world_001",

  "parent_snapshot_id": "snap_001",

  "choice": "help",

  "new_snapshot_id": "snap_002"
}
```

字段定义：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| branch_id | uuid | 分支ID |
| world_id | uuid | 所属世界 |
| parent_snapshot_id | uuid | 分叉点快照 |
| choice | varchar | 用户选择 |
| new_snapshot_id | uuid | 分支后新快照 |

## 6.3 分支隔离

不同剧情分支：

拥有独立：

- World 状态；
- Character 状态；
- Event 记录。

避免：

一个分支影响另一个分支。

## 7. 多结局规格

## 7.1 结局模型

结局由以下共同决定：

- 世界状态；
- 角色状态；
- 关键事件。

## 7.2 结局条件

例如：

```
{
  "ending": "英雄归隐",

  "conditions": [
    "反派死亡",
    "沈月信任>80",
    "完成隐藏事件"
  ]
}
```

## 7.3 结局判定流程

```
剧情完成

↓

读取最终状态

↓

匹配结局规则

↓

确定 Ending

↓

保存结局记录
```

## 7.4 结局存储

存入 `endings` 表。

数据结构：

```
{
  "ending_id": "ending_001",

  "world_id": "world_001",

  "branch_id": "branch_001",

  "conditions": {},

  "result": ""
}
```

字段定义：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| ending_id | uuid | 结局ID |
| world_id | uuid | 所属世界 |
| branch_id | uuid | 所属分支 |
| conditions | jsonb | 满足条件 |
| result | text | 结局内容 |

## 8. Chapter 章节规格

## 8.1 模块定义

章节是剧情生命周期的承载单位。

每章对应状态机的一轮完整流转。

## 8.2 数据表

```
chapters
```

（冻结方案 §6，来源技术需求 §4.2 剧情服务）

字段：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | uuid | 章节ID |
| world_id | uuid | 所属世界 |
| branch_id | uuid | 所属分支 |
| index | int | 章节序号 |
| title | varchar | 章节标题 |
| state | varchar | 当前状态机状态 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

## 9. 快照 / 回滚 / 断点续演

## 9.1 快照

每个关键节点保存 Snapshot，统一为 `world_snapshots` 表（详见 `world.spec.md` §7）。

## 9.2 剧情回滚

用户选择：

返回第三章。

系统：

加载对应 Snapshot。

恢复：

- 世界状态；
- 角色状态；
- 事件状态。

## 9.3 断点续演

用户退出时保存：

```
当前章节

↓

当前状态

↓

未完成事件

↓

Agent 上下文
```

重新进入：

恢复执行。

## 10. 剧情生成流程

章节文本不是直接生成。

流程：

```
剧情状态

↓

事件结构

↓

角色行为

↓

世界变化

↓

writing_agent（写作 Agent）

↓

小说文本
```

story 模块只产出「事件结构 / 角色行为 / 世界变化」三层结构化数据，文学化表达交给 writing_agent。

## 11. 状态机与模块对应

| 状态 | 对应模块 | 主要动作 |
| --- | --- | --- |
| IDLE | `modules/story/state_machine` | 等待章节开始 |
| EVENT_TRIGGER | story_agent + world_agent | 创建事件、规则校验 |
| CHARACTER_INTERACTION | character_agent + memory_agent | 检索记忆、生成角色行动 |
| USER_CHOICE | `api/v1` + state_machine | 收集用户选择 |
| STORY_RESOLUTION | world + character + relationship + memory | 结算并更新状态 |
| CHAPTER_END | writing_agent + `world_snapshots` | 生成章节文本、保存快照 |

（与冻结方案 §7 一致）

## 12. 验收标准

## 12.1 生命周期验收

满足：

- 一章可从 IDLE 流转至 CHAPTER_END；
- 六状态全部实现；
- 非法迁移被守卫拦截。

## 12.2 事件验收

满足：

- 事件包含触发/参与/影响/结果四要素；
- 事件可驱动世界状态变化；
- 事件可生成记忆。

## 12.3 用户干预验收

满足：

1. 用户明确选择可创建分支；
2. 用户自由输入可解析为事件；
3. 不同分支互不影响。

## 12.4 多结局验收

满足：

- 系统可根据最终状态匹配结局；
- 已触发结局可记录；
- 未探索路线可追溯。

## 12.5 回滚与续演验收

满足：

- 可从快照回滚到指定章节；
- 用户退出后可恢复未完成剧情。

## Feature 完成标准

当 story 模块满足：

- 六状态生命周期完整运行；
- 事件驱动世界变化；
- 用户干预可产生独立分支；
- 多结局可根据状态判定；

即可认为「剧情推进与多结局系统」规格实现完成。
