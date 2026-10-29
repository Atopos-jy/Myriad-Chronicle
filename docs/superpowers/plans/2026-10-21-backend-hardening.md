# 后端事务、权限与响应统一实施计划

目标：修复章节半提交、并发重复推进、聊天会话越权和角色编辑回填；统一现有 JSON API 响应。

约束：沿用现有 FastAPI／SQLAlchemy／Agno／React 架构，不迁移业务库，不改写提交，不扩展剧情功能。现有 204 删除响应和 SSE 分片保持原协议，JSON 接口改为 `{ success, message, data, code? }`。

## 1. 章节事务与重试

- 服务层 `run_character_action`、`advance`、`submit_choice` 只写入／flush，由各路由在成功后提交，失败后回滚。
- 新增 `app/services/execution_lock.py`：`acquire_world_execution(session: Session, world_id: UUID) -> None`，使用 PostgreSQL `pg_try_advisory_xact_lock`；竞争立即返回 409，事务结束自动释放。
- 同世界单角色行动、章节推进和用户选择共用锁；取得锁后刷新先前读取的对象。
- 推进重试读取已持久化的事件／反应／选项；相同选择重试返回原结算，不重复修改关系或生成快照，不同选择拒绝。
- 验证：第二角色失败撤销第一角色写入；成功重试不重复调用 Agent、写记忆、加信任或建快照；拒绝审计仍独立保留。

## 2. JSON 响应

- 新增 `app/api/response.py`：泛型 `ApiResponse[T]`、`ok(data, message='成功', code=200)` 和统一异常处理注册函数。
- JSON 成功接口明确声明 `ApiResponse[原响应模型]`，业务对象字段保持不变；HTTP 状态码保留。
- 401／404／409／422／500 使用相同封装，保留 WWW-Authenticate 等响应头；服务器异常不把内部细节回传。
- 204 无响应体，SSE 不包 JSON 外壳；健康检查纳入 JSON 契约。
- 验证：列表、对象、创建、错误、校验失败、204 和 OpenAPI 响应模型。

## 3. 聊天权限

- `/api/chat` 使用现有 JWT 依赖，未登录在创建 SSE 前返回 401。
- 服务在后端以用户 ID 隔离客户端 session_id，同时传入 Agno user_id，不信任客户端提供的所有权。
- 每请求独立 Team，避免进程级共享可变会话状态。
- 验证：未登录拒绝；两用户相同客户端 session_id 访问不同底层会话；同用户同 session_id 延续历史；SSE 格式兼容。

## 4. 前端适配（后端通过后）

- HTTP 服务读取统一响应、解包 data、读取 message；各业务 service 对页面暴露的类型保持不变。
- SSE 请求携带 Bearer token，并复用统一错误处理。核对实际 SSE 换行格式，保留主动终止行为。
- 角色表单按本次打开的编辑对象重新挂载，保证切换编辑与再次新建时正确初始化，不重构表单字段。
- 验证：登录恢复、JSON 错误显示、聊天鉴权／流式读取、编辑 A／B／新建重置；TypeScript、Lint、生产构建。

## 验证环境

自动回归使用独立临时 SQLite 和替代模型，不调用真实模型或修改业务数据。PostgreSQL 锁语义须使用真实 PostgreSQL 联调；若本机无可用实例，在交付说明中明确这一验证限制。

## 实施与验证记录（2026-10-21）

- 已完成上述四项；本轮没有加入时间线守卫，也没有扩展剧情前端。
- 后端全部 46 项测试通过，覆盖章节整体回滚、成功重试、重复选择、执行锁冲突、聊天鉴权与用户隔离、统一响应和错误处理。
- 浏览器先复现问题，再验证修复；6 组回归通过，覆盖角色回填／保存／切换／取消重置、新建空表单、响应解包与错误、204、异常响应结构、现有世界页面和聊天 Bearer／CRLF／401。
- 前端 `npm run check` 和 `npm run build` 通过；Oxlint 保留 5 条既有 effect 警告，没有新增警告。
- 本机 Docker 引擎未运行；尚未验证真实 PostgreSQL 多进程互斥，也未调用真实 LLM。锁测试验证 SQL 函数调用与冲突分支，不代表 PostgreSQL 并发联调已完成。
- 延续仓库对测试目录的忽略设置，本地新增回归未自动纳入 Git；未提交或推送代码，未修改业务数据库。

## 补充验证（2026-10-29）

- 启动 myriad-postgres（PostgreSQL 16.15，宿主机 5433）后新增 `tests/test_execution_lock_pg.py`，以真实实例验证 advisory lock：
  同世界第二个事务立即收到冲突、不同世界互不阻塞、回滚与提交均自动释放、长事务持锁期间持续拒绝、
  事务结束后同名锁可重新取得。7 项全部通过；实例不可用时整体 skip。
- 后端全量 53 项测试通过。
- 仍未验证：真实 LLM 调用下的多角色章节推进耗时与失败回滚；鉴权后的并发 SSE 行为。
