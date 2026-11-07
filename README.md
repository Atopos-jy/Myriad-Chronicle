# 万象境 Myriad Chronicle

一个「多 Agent 驱动的互动小说 / 世界演化」平台：用户创建世界、设定规则、孕育角色，世界在 Agent 的推动下持续产生事实与故事。

| 层 | 技术 |
| --- | --- |
| 前端 | React 19 · TypeScript(strict) · Vite · React Router · Zustand · Radix UI · Tailwind |
| 后端 | FastAPI · SQLAlchemy 2 · PostgreSQL 16 · Agno 多 Agent · SSE |
| 校验 | `tsc --noEmit` + Oxlint + commitlint（husky） |

---

## 一、本地启动

三个进程，顺序不能颠倒：数据库 → 后端 → 前端。

```bash
# 1. 数据库（宿主机 5433，避免与本机已有 5432 冲突）
docker compose up -d

# 2. 后端（backend/.env 里 PORT=8003；依赖用 uv 管理）
cd backend
uv run python -m app.main

# 3. 前端（固定 5180，strictPort）
cd frontend
npm install        # 首次
npm run dev
```

# 4. 账号和密码
账号：demo@myriad.local   密码：myriad1234


打开 <http://localhost:5180>。

- 后端接口文档：<http://127.0.0.1:8003/docs>
- 前端接口基址：`VITE_API_BASE_URL`，未设置时默认 `http://127.0.0.1:8003`（见 `frontend/src/services/http.ts`）
- 后端配置：`backend/.env`（由 `.env.example` 复制），必须与 `CORS_ORIGINS` 里的前端端口一致

提交前跑一次：

```bash
cd frontend && npm run check     # typecheck + lint
```

---

## 二、本地账号

开发库里目前有两个账号，密码经 PBKDF2 加盐哈希存储，**无法从数据库反查**。

| 邮箱 | 密码 | 说明 |
| --- | --- | --- |
| `demo@myriad.local` | `myriad1234` | 昵称「说书人」，持有世界「神仙不渡」，日常开发用这个 |
| `other@myriad.local` | 未记录 | 昵称 passerby，用于验证跨用户权限隔离；需要时可直接重置 |

也可以直接在 `/register` 注册新账号——注册即返回 token，不需要再登录一次。

> 这两个账号与密码只对本地开发有意义，**不要**把它们用在任何部署环境。生产必须替换 `SECRET_KEY`（当前 `.env` 未设置，使用代码里的开发默认值）。

### 登录不上时的排查顺序

按命中率排：

1. **后端没起来**：`8003` 没有监听时，登录请求直接失败，页面只会显示错误，看起来像「密码不对」。先确认 `Get-NetTCPConnection -LocalPort 8003` 有结果，或直接访问 `/docs`。
2. **PostgreSQL 停了**：数据库不可用时登录会卡住或超时。`docker compose up -d` 后确认 `5433` 在监听。
3. **token 过期**：有效期 24 小时（`ACCESS_TOKEN_EXPIRE_MINUTES`）。过期后 `/auth/me` 返回 401，前端清空登录态并跳回 `/login`，重新登录即可。
4. **端口被占**：后端换端口时必须同步改前端 `VITE_API_BASE_URL` 与后端 `CORS_ORIGINS`，否则浏览器会拦跨域。
5. **密码确实不对**：用下面的方式重置，不要试图从库里找回。

```bash
# 在 backend 目录下重置某个账号的密码
.venv/Scripts/python.exe -c "import sys; sys.path.insert(0,'.'); \
from sqlalchemy import select; from app.core.security import hash_password; \
from app.models.user import User; from app.storage.pg import SessionLocal; \
pw='myriad1234'; s=SessionLocal(); u=s.scalar(select(User).where(User.email=='demo@myriad.local')); \
u.hashed_password=hash_password(pw); s.commit(); print('reset ok')"
```

---

## 三、仓库结构

```
Myriad-Chronicle/
├── backend/                 FastAPI 服务
│   ├── app/api/routes/      auth · worlds · characters · relationships · places · story · chat
│   ├── app/models/          SQLAlchemy 实体
│   ├── app/services/        Agent 执行、章节推进、世界校验
│   ├── app/agents/          Agno 多 Agent（成员、团队、工具、上下文）
│   └── tests/               不经本地数据库的接口测试
├── frontend/                React 前端（详见第四节）
├── docs/
│   ├── design/              页面设计图与索引（README.md）
│   └── *.md                 产品、世界模型、史书等设计文档
├── docker-compose.yml       本地 PostgreSQL
└── AGENTS.md                工程约定（提交信息、目录、样式、组件）
```

后端路由模块与前端业务域是一一对应的，这是前端分层的判断依据，不是巧合。

---

## 四、前端目录设计

### 4.1 要解决的问题

页面从 6 个长到 13 个之后，真正的麻烦不是「组件太多」，而是**一个业务域分散在五个顶层目录里**：

- 改众生谱要同时动 `components/character/`、`types/domain.ts`、`services/characters.ts`、`services/memory.ts`、`constants/character.ts`
- `types/domain.ts` 一个文件里躺着 world / place / character / story / auth 五套类型，被 40 处引用
- 共享层里混进了只服务单个页面的东西（`components/agent/` 只有对话页用）

所以按「文件类型」分层的目录在页面变多后会持续稀释：`components/` 里既有通用按钮又有业务表单，边界只能靠记忆。

### 4.2 判定规则

顶层只允许两类目录，**不平级**：

| 类别 | 含义 | 当前成员 |
| --- | --- | --- |
| 分层 | 一类文件 | `components/` `constants/` `hooks/` `layouts/` `pages/` `stores/` `types/`（`lib/` 待第 2 步建立） |
| 域 | 一个业务 | 目标为 `world/` `character/` `place/` `story/`，迁移中 |

- **域 = 后端一个路由模块**。后端加模块，前端加同名域，不需要重新讨论「这个文件放哪」。
- **域用单数、页面用任务名**：`world/` 是域，`pages/worlds/`、`pages/world-atlas/`、`pages/world-characters/` 是页面。
- 新增顶层目录前先自问：它是「一类文件」还是「一个业务」？两者不能并列。

### 4.3 域内结构

一个域自带它的类型、接口和呈现，不再散回分层目录：

```
world/
├── types.ts          该域的数据契约
├── api.ts            该域请求（对应后端 /api/worlds）
├── presentation.ts   字段格式化与展示规则（题材名、场景图、规则中文名）
├── constants.ts      只属于该域的常量
├── hooks/            只服务该域的 hook
└── components/       只服务该域的组件
```

四条约束：

1. 域内**不写 `index.ts` 统一导出**——直接引用具体文件，避免循环依赖和整域被打包。
2. 域之间不 import 对方内部文件；确需共用时提到 `components/ui/`、`lib/` 或 `stores/`，并说明为什么它是跨域能力。
3. 只被一个页面用的东西放页面内，**出现第二个消费方的那一刻就下沉**，不允许「先放共享层以后再说」。
4. 页面之间不得互相 import。

### 4.4 目标形态

```
frontend/src/
├── components/
│   ├── ui/                    无业务通用原语（Button / Field / Modal / Tabs …）
│   └── agent/                 Agent 可视化（显式例外，见下）
├── constants/navigation.ts    跨页导航与筛选
├── hooks/                     跨域 hook
├── layouts/                   CreatorShell · WorldWorkspace
├── lib/                       与业务无关的底层：http · authToken · session
├── pages/                     路由入口，只做组装
├── stores/                    全局状态（会话、Agent 运行时）
├── types/                     后端信封与 SSE 帧
│
├── world/       types · api · presentation · hooks/ · components/
├── character/   types · api · memory-api · relationships-api · constants · components/
├── place/       types · api
└── story/       types · api
```

### 4.5 预期收益与代价

- **收益**：改一个业务只在一个文件夹内；新增业务是一次复制而非讨论；`services/`、`utils/` 这类「万能抽屉」最终清空。
- **代价**：域的判定需要人做一次判断（某个组件到底属于域还是页面）；跨域共享要显式提到分层目录，不能图省事互相引用。
- **不做的事**：不引入 `features/` 与 `pages/` 并存的双重切片；不为「以后可能用」预先建空目录。空目录意味着决定还没做，后来人会往里乱放。

### 4.6 例外：`components/agent/`

按规则它应该放 `pages/chat/components/`（目前只有对话页消费）。保留在共享层的原因是：它对应一条独立的 SSE 数据链路（`hooks/useAgentStream.ts` + `hooks/useSSE.ts` + `stores/useMyriadStore.ts`），观天台后续可能复用同一套 Agent 可视化。

**触发条件**：一旦出现第二个消费方，立即转为独立的 `agent/` 域。

### 4.7 迁移状态

按域逐个搬，每步单独跑 `npm run check`、单独提交。第 1 步已完成：

| 步骤 | 内容 | 状态 |
| --- | --- | --- |
| 1 | 删死代码；页面私有常量收回页面内（`pages/explore/art.ts`、`pages/world-atlas/atlas.ts`、`pages/world-create/steps.ts`）；表单分区与创世步骤解耦 | ✅ |
| 2 | 建 `lib/`：`http.ts`、`authToken.ts`、`session.ts` | 待做 |
| 3 | `world/` 域：拆 `types/domain.ts` 的 World 段，搬 `services/worlds.ts`、`utils/worldPresentation.ts`、`components/world/` | 待做 |
| 4 | `place/`、`story/` 域 | 待做 |
| 5 | `character/`、`auth/` 域 | 待做 |

未迁移的域暂时仍落在旧位置（`components/<domain>/`、`services/`、`constants/`），迁移完成后删除旧位置。**不要**在新代码里继续往这些旧位置添加内容。

### 4.8 一个具体的依赖方向例子

分步创世需要一个「表单有哪些分区」的概念，创世殿还需要「走到第几步」。这两件事接近但不同，若共用同一个类型，共享组件就会反向 import 页面：

```ts
// components/world/world-editor-model.ts —— 表单自己有什么
export type EditorSectionKey = 'origin' | 'land' | 'law'
export function validateWorldEditorSection(form, section: EditorSectionKey)

// pages/world-create/steps.ts —— 页面怎么组织这些分区
export type GenesisStepKey = 'origin' | 'land' | 'law' | 'confirm'
export function isFormStep(key): key is GenesisFormStepKey
```

共享层只认「渲染哪一节」，页面负责「第几步对应哪一节」。`components/` 里不应出现「创世殿」这个词。

---

## 五、文档索引

| 文档 | 内容 |
| --- | --- |
| [产品与全站页面设计](docs/万象境产品与全站页面设计文档.md) | 路由、各页面职责、交互边界、视觉基准、实施次序 |
| [世界模型设计](docs/万象境世界模型设计文档.md) | 世界 / 角色 / 地点 / 事件的数据与演化规则 |
| [万象史书与章节阅读](docs/万象史书与章节阅读设计文档.md) | 史书馆、阅读器、章节状态与因果追溯 |
| [互动小说平台需求规格](docs/万象互动小说平台需求规格说明书.md) | 需求全集 |
| [页面设计图索引](docs/design/README.md) | 15 张设计图与对应页面 |
| [工程约定](AGENTS.md) | 提交信息、目录、样式、UI 组件的硬性规则 |

---

## 六、已知边界

- 创世殿的分步草稿**只存在页面内存**，刷新即丢；提交仍是最后一步一次 `POST /worlds`，没有草稿接口。
- 初始角色与关系的「原子联合创建」尚无契约，所以创世流程里没有「孕育众生」这一步，创建后到众生谱补充。
- 持续自动演化、快照恢复、命运分支都还是目标能力，页面存在不等于业务闭环完成。
- 地点已具备归一化坐标与画布落点，但观天台场景尚未读取，不伪造人物在地图上的精确位置。
