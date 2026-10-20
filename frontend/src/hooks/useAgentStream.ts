/**
 * 领域 hook：订阅 /api/chat 的 SSE 流，并把每一帧写入 store。
 * 传输细节交给 useSSE；组件从 store 读数据（见 stores/selectors.ts）。
 */

import { useCallback } from 'react'

import { useMyriadStore } from '../stores/useMyriadStore'
import type { AgentChunk } from '../types/api'
import { useSSE } from './useSSE'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8003'

export interface UseAgentStreamResult {
  send: (message: string, sessionId: string) => Promise<void>
  stop: () => void
}

export function useAgentStream(): UseAgentStreamResult {
  const { start, stop } = useSSE<AgentChunk>({
    onMessage: (chunk) => {
      const store = useMyriadStore.getState()
      store.ingest(chunk) // 喂画布 + 日志面板
      if (chunk.content) store.appendAssistantDelta(chunk.content)
      if (chunk.error) store.failAssistant(chunk.error)
    },
    // 流结束（含正常读完与主动 stop）时关掉流式态
    onClose: () => useMyriadStore.getState().endStream(),
    onError: (error) => useMyriadStore.getState().failAssistant(error.message),
  })

  const send = useCallback(
    async (message: string, sessionId: string) => {
      const store = useMyriadStore.getState()
      store.resetAgents()
      store.beginStream()
      store.appendUserMessage(message)
      try {
        await start(`${API_BASE}/api/chat`, { message, session_id: sessionId })
      } finally {
        useMyriadStore.getState().endStream()
      }
    },
    [start],
  )

  return { send, stop }
}
