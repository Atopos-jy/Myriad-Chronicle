# 万象境 Myriad-Chronicle · 前端

多 Agent 平台的 Web 前端：Vite 8 + React 19 + TypeScript 6 + Tailwind v4。
后端为 FastAPI + Agno（见 `../backend`）。

## 页面结构

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/login` | `pages/LoginPage.tsx` | 登录（邮箱 + 密码） |
| `/register` | `pages/RegisterPage.tsx` | 注册，成功后直接登录 |
| `/worlds` | `pages/WorldsPage.tsx` | 世界卡片列表，新建 / 删除世界 |
| `/worlds/:worldId` | `pages/WorldDetailPage.tsx` | 世界设定概览 + 角色管理 + 人物关系图 + 记忆 |
| `/chat` | `pages/ChatPage.tsx` | Agent 工作流画布 + 对话 + SSE 事件日志 |

外壳与导航在 `layouts/AppShell.tsx`，路由集中在 `App.tsx`。

## 认证

JWT Bearer。注册 / 登录都直接返回 token，存 localStorage（`utils/authToken.ts`）。

- `services/http.ts` 统一附加 `Authorization: Bearer …`，并在收到 401 时清空登录态；
- `components/auth/RequireAuth.tsx` 守卫未登录访问，`/worlds`、`/chat` 都在它之下；
- 刷新页面时 `App.tsx` 调 `/auth/me` 恢复登录态，恢复完成前守卫不跳转（否则刷新会被弹走）；
- 后端按 `worlds.owner_id` 过滤，用户只能看到自己创建的世界，越权访问返回 404。

## 领域模块

| 区域 | 关键文件 | 说明 |
| --- | --- | --- |
| 世界表单 | `components/world/WorldCreateDialog.tsx` | 基础信息 + 世界设定 + 世界规则三段式 |
| 角色卡片 | `components/character/CharacterCard.tsx` | 身份摘要、人格特征、情绪强度条 |
| 角色表单 | `components/character/CharacterFormDialog.tsx` | 覆盖 spec 七模块状态 |
| 目标编辑器 | `components/character/GoalEditor.tsx` | 长期 / 短期目标动态行编辑 |
| 条件规则 | `components/character/ConditionalRulesEditor.tsx` | `condition → action` 行编辑 |
| 关系图 | `components/relationship/RelationshipGraph.tsx` | 原生 SVG 有向图，颜色表信任正负 |
| 关系表单 | `components/relationship/RelationshipDialog.tsx` | 主体 / 对象 / 类型 / 信任 / 亲密 |
| 记忆面板 | `components/memory/MemoryPanel.tsx` | 按角色 / 类型 / 关键词筛选记忆 |
| 记忆表单 | `components/memory/MemoryDialog.tsx` | 三类记忆（短期 / 长期 / 核心事实） |

## 数据流

```
service（HTTP，services/*.ts）
      ↓
页面局部 state（列表与弹窗）
      ↓
组件
```

对话链路另有一套 store：

```
useSSE（通用 SSE 读取，无业务）
      ↓ 每一帧
useAgentStream（领域逻辑：写入 store）
      ↓
stores/useMyriadStore（唯一真源：session / chat / agent）
      ↓ selectors
组件
```

- 传输层类型：`types/api.ts`（与后端 `ChatChunk` 对齐）。
- 业务领域类型：`types/domain.ts`（与后端 world / character / relationship schemas 对齐）。
- UI 领域类型：`types/agent.ts`。
- 选择器：`stores/selectors.ts`（返回新数组的 selector 必须用 `useShallow`）。

所有后端访问都经 `services/http.ts`，它统一了 baseURL、JSON 头与错误文案提取。

## 开发

```bash
npm install
npm run dev     # 端口已固定在 5180（见 package.json），且已在后端 CORS 白名单内
npm run build   # tsc -b + vite build
npm run lint
```

后端默认监听 **8003**（`backend/.env` 的 `PORT`）。本机 8000 被其他服务占用，8001 / 8002 留有无法终止的旧实例，详见 `.workbuddy/memory/MEMORY.md`。
若改动后端端口，同步改 `VITE_API_BASE_URL` 与后端 `CORS_ORIGINS`。

## 环境变量

复制 `.env.example` 为 `.env`，按需修改：

```
VITE_API_BASE_URL=http://127.0.0.1:8003
```

未设置时代码内默认值即为 `http://127.0.0.1:8003`，因此本地开发可不建 `.env`。
