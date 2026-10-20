# 项目长期记忆

## 项目是什么

万象境 Myriad Chronicle：基于 Multi-Agent 的互动小说平台。
5 个 Agent：`world_agent` / `story_agent`（唯一调度入口）/ `character_agent`（每角色一实例）/ `memory_agent` / `writing_agent`。
角色有七模块状态：identity / personality / behavior_rules / long_term_goals / short_term_goals / emotion_state / historical_memory。

**术语与数据模型的唯一事实来源是 `docs/万象境文档一致性冻结方案.md`**，任何改动先对照它，不要自定义术语。

## 本地开发端口约定（重要）

| 服务 | 端口 | 备注 |
| --- | --- | --- |
| PostgreSQL | 5433 | `docker compose up -d`，账号 myriad/myriad，库 myriad_chronicle |
| 后端 FastAPI | **8003** | 8000 被「交付管理平台」占用；8001、8002 有杀不掉的旧实例 |
| 前端 Vite | **5180** | 5173~5176 全被占用；5180 已写进后端 CORS 白名单 |

改端口要同步三处：`backend/.env` 的 `PORT` 与 `CORS_ORIGINS`、`frontend` 的 `VITE_API_BASE_URL`。

**端口占用的坑（重要）**：通过 Bash 工具的 `run_in_background` 启动的 uvicorn，如果后台任务 ID 丢失，进程会变成**沙箱外的孤儿**——`netstat` 能看到、但 `taskkill` / `Stop-Process` / `kill` 全都报"进程不存在"，无法终止。
所以：启动长驻服务后**务必记下 task_id**，结束前用 TaskStop 停掉；否则只能换端口。

## 认证

JWT Bearer，密码用标准库 `hashlib.pbkdf2_hmac`（**没有 bcrypt/passlib 依赖**），token 用 PyJWT。
前端 token 存 localStorage，key 是 `myriad.token`。
后端按 `worlds.owner_id` 做归属隔离，越权与不存在都返回 404（不泄露他人资源是否存在）。
演示账号：`demo@myriad.local` / `myriad123`。

**注意**：`SECRET_KEY` 默认是 `dev-only-secret-change-me`，上线前必须在 `backend/.env` 里换掉。

## 数据表现状（16 张）

账号 / 世界：`users` / `worlds`
角色：`characters` + `character_{identity,personality,behavior_rules,goals,emotion_state,runtime_state,memory,relationships}`
剧情：`chapters` / `events` / `story_branches` / `world_snapshots` / `endings`

`characters` 表有一个 `agent_config`(jsonb) 字段，是冻结方案 §5 订的（存 Agent 配置），当前为空对象、代码里还没用到。

## 进度（2026-10-20 核对）

Phase 3「character_agent 决策闭环」**已由用户实现并跑通**：
`app/agents/context/character_context.py`、`app/agents/members/character_agent.py`、
`app/services/character_act_service.py`、`app/api/routes/agent.py` 都已就位。
接口 `POST /api/characters/{id}/act`，输出 JSON 契约 + `_extract_json` 三层兜底 + 失败 rollback。

剧情状态机（2026-10-20 完成）：`app/services/story_service.py` + `app/models/story.py` + `app/api/routes/story.py`。
六状态迁移表 `ALLOWED` 是唯一真源；接口 `POST /chapters/{id}/advance` 自动推进到下一个需要人工介入的点，
`POST /chapters/{id}/choose` 结算并收尾。`chapters.context` 存中间数据（pending_options / participants / snapshot_id）。

未做：world_agent 规则校验、story_agent 自动生成事件、真正的分支隔离与多结局、memory/writing Agent、Redis/向量库。

## 记忆与运行时状态

- `character_memory` 三类共用一表：`memory_type` = `short_term` / `long_term` / `core_fact`
- `character_runtime_state`（health / location / current_chapter）
- 文档原计划短期记忆走 Redis、长期记忆走向量库，**当前都落在 PostgreSQL**——检索走 importance 降序 + 时间倒序 + `ILIKE` 关键词。接入向量库后只需替换 `list_memories` 的检索实现，表结构和接口契约不用改。
- 记忆表**没有 embedding 列**，等真接向量库时再加。

## 数据库迁移的坑

`init_db()` 走的是 `Base.metadata.create_all()`，**只会建新表，不会给已有表加列**。
`worlds.owner_id`（加用户归属）和 `worlds.timeline`（加时间线）都是手工 `ALTER TABLE` 补的。以后再加字段记得这一点。

另：`ALTER TABLE ... DEFAULT :param` 会报 `IndeterminateDatatype`，默认值要用字面量（如 `'{}'::jsonb`）。

## 环境坑

- **不要占用 8000**，那是用户另一个项目（交付管理平台）在用。
- Vite 清理 `dist/`、`node_modules/.vite/` 时，环境的 safe-delete 工具会报 `trash operation` 失败 → 先手动 `rm -rf` 再 `npm run build` / `npm run dev`。
- 前端 dev server 只监听 IPv6 `[::1]`，用 `http://localhost:5180` 访问，`127.0.0.1` 连不上。
- 后端改了 `.env` 后 uvicorn `--reload` 不会重载（只监听 .py），必须手动重启。

## 代码结构约定

- 后端是扁平结构 `app/{agents,api,core,models,services,storage}`，不是 plan.md 里画的 `modules/*`（plan 是理想目录，实际没照做）。
- `app/storage/db.py` 是 Agno 会话存储（SQLite），`app/storage/pg.py` 是业务库（PostgreSQL），两者不要混用。
- 前端所有后端访问必须走 `services/http.ts`，不要在组件里直接 fetch。
- tsconfig 开了 `erasableSyntaxOnly`：禁止 enum、禁止构造函数参数属性（`constructor(readonly x: T)`）。
