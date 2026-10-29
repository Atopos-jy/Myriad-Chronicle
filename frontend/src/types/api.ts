/**
 * 与后端 Pydantic 模型对齐的 TS 类型。
 * 对应 backend/app/api/schemas/chat.py。
 */

/** JSON 接口统一响应；SSE 和 204 响应不使用此结构。 */
export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T | null
  code?: number
}

export interface ChatRequest {
  message: string
  session_id: string
}

/**
 * Agno RunEvent 名。
 * 用开放联合（`string & {}`）：保留已知事件的字面量补全，同时容忍后端新增事件不报错。
 * 注意：tsconfig 开了 erasableSyntaxOnly，禁止用 enum。
 */
export type AgentEventName =
  | 'RunStarted'
  | 'RunContent'
  | 'RunContentCompleted'
  | 'RunCompleted'
  | 'ToolCallStarted'
  | 'ToolCallCompleted'
  | 'ToolCallError'
  | 'ReasoningStep'
  | 'RunError'
  | (string & {})

/** SSE 单条数据帧（对应后端 ChatChunk）。 */
export interface AgentChunk {
  content: string
  done: boolean
  error: string | null
  // ---- Agent 元数据（可选，旧帧缺失时为 undefined）----
  event?: AgentEventName | null
  agent_id?: string | null
  agent_name?: string | null
  tool_name?: string | null
}

export interface HealthResponse {
  status: string
  app: string
}
