/** 生成会话 ID：同一 ID 的多次请求在后端共享上下文。 */
export function createSessionId(): string {
  return `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
