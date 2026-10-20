/**
 * 全局状态（Zustand）：会话 / 对话 / Agent 运行时。
 * 这里是唯一真源；hook 负责写入，组件通过 selectors 订阅读取。
 */

import { create } from 'zustand'

import type { AgentChunk } from '../types/api'
import type {
  AgentNode,
  AgentNodeStatus,
  AgentTimelineItem,
  ChatMessage,
} from '../types/agent'
import { createSessionId } from '../utils/session'

/** Team Leader 名（与 backend/app/agents/team/report_team.py 的 TEAM_NAME 保持一致） */
const TEAM_NAME = 'Myriad Team'

// ---------------- slice 契约 ----------------

interface SessionSlice {
  sessionId: string
}

interface ChatSlice {
  messages: ChatMessage[]
  streaming: boolean
  beginStream: () => void
  appendUserMessage: (text: string) => void
  appendAssistantDelta: (delta: string) => void
  failAssistant: (error: string) => void
  endStream: () => void
  resetChat: () => void
}

interface AgentSlice {
  nodes: Record<string, AgentNode>
  nodeOrder: string[]
  timeline: AgentTimelineItem[]
  ingest: (chunk: AgentChunk) => void
  resetAgents: () => void
}

export type MyriadStore = SessionSlice & ChatSlice & AgentSlice

// ---------------- 内部工具 ----------------

let uid = 0
const nextId = (prefix: string) => `${prefix}-${++uid}`

/** 依据事件推进节点状态；单调收敛，done 不回退。 */
function nextStatus(prev: AgentNodeStatus, chunk: AgentChunk): AgentNodeStatus {
  if (chunk.error) return 'error'
  switch (chunk.event) {
    case 'RunStarted':
    case 'RunContent':
    case 'ToolCallStarted':
      return 'active'
    case 'RunContentCompleted':
    case 'RunCompleted':
      return 'done'
    case 'RunError':
      return 'error'
    default:
      return prev
  }
}

/** 依据一帧更新画布节点集合。 */
function applyNodeTransition(
  state: AgentSlice,
  chunk: AgentChunk,
): Pick<AgentSlice, 'nodes' | 'nodeOrder'> {
  const name = chunk.agent_name || TEAM_NAME
  const id = chunk.agent_id || name
  const prev = state.nodes[id]
  const node: AgentNode = {
    id,
    name,
    role: name === TEAM_NAME ? 'leader' : 'member',
    status: nextStatus(prev?.status ?? 'idle', chunk),
    lastEvent: chunk.event ?? prev?.lastEvent ?? null,
    toolName: chunk.tool_name ?? prev?.toolName ?? null,
    updatedAt: Date.now(),
  }
  return {
    nodes: { ...state.nodes, [id]: node },
    nodeOrder: state.nodeOrder.includes(id) ? state.nodeOrder : [...state.nodeOrder, id],
  }
}

/**
 * 追加一条日志事件。
 * 逐 token 的 RunContent 会合并到上一条，避免日志被 token 刷爆。
 */
function appendTimeline(
  timeline: AgentTimelineItem[],
  chunk: AgentChunk,
): AgentTimelineItem[] {
  const last = timeline[timeline.length - 1]
  const name = chunk.agent_name ?? TEAM_NAME
  if (
    chunk.event === 'RunContent' &&
    last?.event === 'RunContent' &&
    last.agentName === name &&
    !last.done
  ) {
    const merged: AgentTimelineItem = { ...last, content: last.content + chunk.content }
    return [...timeline.slice(0, -1), merged]
  }
  return [
    ...timeline,
    {
      id: nextId('t'),
      seq: timeline.length + 1,
      event: chunk.event ?? null,
      agentName: name,
      toolName: chunk.tool_name ?? null,
      content: chunk.content,
      error: chunk.error,
      done: chunk.done,
    },
  ]
}

// ---------------- store ----------------

export const useMyriadStore = create<MyriadStore>()((set) => ({
  // ---------- session ----------
  sessionId: createSessionId(),

  // ---------- chat ----------
  messages: [],
  streaming: false,
  beginStream: () => set({ streaming: true, messages: [] }),
  appendUserMessage: (text) =>
    set((s) => ({
      messages: [...s.messages, { id: nextId('m'), role: 'user', content: text, error: null }],
    })),
  // 助手消息：累加到「最后一条 assistant」，没有则新建
  appendAssistantDelta: (delta) =>
    set((s) => {
      const messages = s.messages.slice()
      const last = messages[messages.length - 1]
      if (last?.role === 'assistant') {
        messages[messages.length - 1] = { ...last, content: last.content + delta }
      } else {
        messages.push({ id: nextId('m'), role: 'assistant', content: delta, error: null })
      }
      return { messages }
    }),
  failAssistant: (error) =>
    set((s) => {
      const messages = s.messages.slice()
      const last = messages[messages.length - 1]
      if (last?.role === 'assistant') {
        messages[messages.length - 1] = { ...last, error }
      } else {
        messages.push({ id: nextId('m'), role: 'assistant', content: '', error })
      }
      return { messages }
    }),
  endStream: () => set({ streaming: false }),
  resetChat: () => set({ messages: [], streaming: false }),

  // ---------- agent ----------
  nodes: {},
  nodeOrder: [],
  timeline: [],
  ingest: (chunk) =>
    set((s) => ({
      timeline: appendTimeline(s.timeline, chunk),
      ...applyNodeTransition(s, chunk),
    })),
  resetAgents: () => set({ nodes: {}, nodeOrder: [], timeline: [] }),
}))
