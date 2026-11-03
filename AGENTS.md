# 仓库工程约定

## 提交信息

- 标题格式为 `type: 描述`，例如 `feat: 新增世界规则校验`、`fix: 修复角色状态更新`。
- 不使用 scope 括号；使用半角冒号，冒号后一个空格，描述不能为空。
- type 使用 `build`、`chore`、`ci`、`docs`、`feat`、`fix`、`perf`、`refactor`、`revert`、`style`、`test`。
- 标题最多 100 字符；中文描述优先，可保留英文技术名词；正文按需填写。
- Git 自动生成的 merge／revert 等信息遵循 commitlint 默认忽略规则。
- 提交前必须通过 TypeScript 类型检查和现有 Oxlint 检查；提交信息由 commit-msg hook 校验。
- 不擅自提交、推送或改写历史提交；这些操作需要用户明确要求。

## 前端类型与导入

- 保持 TypeScript `strict` 检查开启；不得通过 `any` 或关闭检查规避错误。
- `@/` 指向 `frontend/src/`，新增跨目录源码导入优先使用 `@/`。
- TypeScript 和 Vite 的路径别名配置须保持一致。

## 前端目录结构

### 顶层只有两类：分层与域

- **分层**：`components/`（无业务通用 UI）、`constants/`（跨域展示常量）、`hooks/`（跨域 hook）、`layouts/`、`lib/`（与业务无关的底层封装，如 HTTP 实例与令牌读写）、`pages/`（路由入口）、`stores/`（全局状态）、`types/`（仅后端信封、SSE 帧与 `agent.ts`）。
- **域**：单数实体名，且与后端路由模块一一对应 —— `world/`、`character/`、`place/`、`story/`。后端新增一个路由模块，前端新增一个同名域，不再单独讨论「这个文件该放哪」。
- 新增顶层目录前先判断它是「一类文件」还是「一个业务」，两者不并列。域用单数、页面用任务名：`world/` 是域，`pages/worlds/`、`pages/world-atlas/`、`pages/world-characters/` 是页面。

### 域内结构

一个域自带它的类型、接口与呈现，不再散落回分层目录：

- `types.ts` 该域类型；`api.ts` 该域请求；`presentation.ts` 字段格式化与展示规则（题材名、封面回退等）。
- 只服务该域的组件放 `components/`，专属 hook 放 `hooks/`，专属常量放 `constants.ts`。
- 域之间不 import 对方的内部文件；确需共用时提到 `components/ui/`、`lib/` 或 `stores/`，并说明为什么它是跨域能力。
- 域内不写 `index.ts` 统一导出：直接引用具体文件，避免循环依赖和整域被打包。

### 页面

- 一个页面一个目录，路由入口固定 `pages/<page>/index.tsx`，如 `pages/worlds/`、`pages/world-atlas/`。
- 只被某个页面使用的组件放 `pages/<page>/components/`；**出现第二个消费方的那一刻就下沉**，不允许先放共享层以后再说。
- 页面之间不得互相 import。跨页面共用的界面下沉到域或 `components/ui/`。
- 页面入口只持有状态与副作用，视觉分区拆成子组件；单个文件超过约 150 行就该考虑拆分。

### 命名与常量

- 常量只描述结构与语义，样式和布局留在组件里；图标使用 `lucide-react` 组件，不手写 SVG 或方块拼图标。
- 导航与筛选这类跨页配置留在 `src/constants/navigation.ts`；属于某个域的名称、封面与文案放该域 `presentation.ts`，页面里不内联。

### 例外

- `components/agent/` 暂留共享层：Agent 可视化目前只有 `pages/chat/` 消费，按规则应放 `pages/chat/components/`；保留是因为它对应一条独立的 SSE 数据链路，后续观天台可能复用。一旦出现第二个消费方，即转为独立的 `agent/` 域。

### 迁移状态

域切片按域逐个推进。未迁移的域仍临时落在 `components/<domain>/`、`services/`、`constants/`，该域迁移完成后删除旧位置；`services/` 最终应清空并移除，业务接口只存在域内 `api.ts`。

## 前端样式

- 样式一律用 Tailwind 工具类直接写在 JSX 的 `className` 上；不新增 `.css`、`.scss`、`.less`、CSS Modules 等独立样式文件。
- 唯一例外是 `frontend/src/index.css`：只允许放全局设计变量（`--ink-*`、`--paper*`、`--gold*`）、`@layer` 声明顺序、Radix 弹层动效与纸纹这类无法用工具类表达的全局规则。页面与组件不得 import 其他 CSS 文件。
- 引用设计变量用 Tailwind 任意值语法，例如 `text-[var(--ink-700)]`、`border-[var(--ink-200)]`，不要为此另写类名。
- 禁止用 `style` 传静态样式；只有运行时才确定的值（封面渐变、进度条宽度、图谱坐标）才允许 `style`。
- 条件样式靠拼接 className（模板字符串或数组 join），不要拼 style 对象；同一元素的多组类名保持可读，超过三行就抽成局部常量。
- 不写 `<style>` 标签，也不在组件内注入 CSS 字符串。
- 确需复用一组样式时，抽成组件或 `className` 常量，而不是新建样式表。
- 注意 `index.css` 顶部有少量**无层级**规则（`.ui-button` 的 `gap` / `min-height`、`.ui-text-input` 的 `height` 等）。无层级样式优先于 Tailwind 的 `utilities` 层，需要覆盖这些属性时用 `!` 后缀，例如 `gap-2.5!`、`min-h-[42px]!`。

## 前端 UI 组件

- 交互原语统一用 Radix（`@radix-ui/react-*`），样式层集中在 `frontend/src/components/ui/`；页面层不直接使用无样式的 Radix 原语。
- 现有封装：`Modal`（Dialog）、`Field` / `TextInput` / `TextArea` / `Select`（Label + Select）、`Slider`、`Tabs`、`Button`、`TagInput`、`Feedback`。
- 封装保持简单受控 API：例如 `Select` 仍是 `options` + `value` + `onChange`，换底层实现时调用方无需改动。
- Radix Select 不接受空字符串 value；空值语义（「全部」「未指定」）由 `Field.tsx` 内部哨兵值转换，对外依旧传 `''`。
- 视觉沿用 stone 色系与圆角边框；弹层动效集中写在 `src/index.css` 的 `.ui-*` 规则里，并保留 `prefers-reduced-motion` 降级。
- 新增交互优先复用现有封装；确需新原语时按同样方式封装后再使用。
- 文本输入统一由 Radix Themes 的 TextField／TextArea 实现；按钮使用 Themes Button。项目源码不直接编写原生 input／textarea／select／button 标签。
- 删除确认统一使用 ConfirmDialog（Radix Alert Dialog），通过 useConfirm 获取确认结果，不使用 window.confirm。
- 同一动作只保留一个入口。窄屏把导航收进抽屉时只搬导航，账号与退出留在顶栏账号区随布局自适应；不为「另一种宽度」复制一份相同按钮。顶栏与抽屉、页面头与页脚不得出现同义的重复操作。


## 工具入口

- Node 开发依赖集中在 `frontend/package.json`，不另建根目录 npm 项目。
- 在 frontend 安装依赖时，prepare 自动安装仓库根目录的 Husky hooks。
- `typecheck` 检查前端源码和 Vite 配置，不生成构建产物；`check` 依次运行 typecheck 和 lint。
- 提交信息规范以 `frontend/commitlint.config.mjs` 为可执行校验来源。
