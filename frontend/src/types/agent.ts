/**
 * 前端 UI 领域类型：工作流画布节点、对话消息、事件时间线。
 * 传输层类型在 ./api.ts。
 */

import type { AgentEventName } from './api'

/** 画布节点状态机：空闲 / 执行中 / 已完成 / 出错 */
export type AgentNodeStatus = 'idle' | 'active' | 'done' | 'error'

/** 画布上的一个 Agent 节点 */
export interface AgentNode {
  id: string
  name: string
  role: 'leader' | 'member'
  status: AgentNodeStatus
  lastEvent: AgentEventName | null
  toolName: string | null
  updatedAt: number
}

/** 一条对话消息（用户或助手） */
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  error: string | null
}

/** 日志面板中的一条事件（SSE 帧的 UI 投影） */
export interface AgentTimelineItem {
  id: string
  seq: number
  event: AgentEventName | null
  agentName: string
  toolName: string | null
  content: string
  error: string | null
  done: boolean
}
