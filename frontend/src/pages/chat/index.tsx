import { AgentTimeline } from '@/components/agent/AgentTimeline'
import { AgentWorkflowCanvas } from '@/components/agent/AgentWorkflowCanvas'
import { ChatPanel } from '@/components/agent/ChatPanel'
import { useAgentStream } from '@/hooks/useAgentStream'
import { useMessages, useSessionId, useStreaming } from '@/stores/selectors'

/** 对话页：Agent 工作流画布 + 对话面板 + 事件日志。 */
export function ChatPage() {
  const { send, stop } = useAgentStream()
  const messages = useMessages()
  const streaming = useStreaming()
  const sessionId = useSessionId()

  return (
    <div className="mx-auto max-w-6xl px-8 py-10 text-stone-800">
      <header className="mb-8 border-b border-stone-300 pb-6">
        <h1 className="text-4xl tracking-widest text-stone-900">万象境</h1>
        <p className="mt-2 text-sm text-stone-500">Agno 多 Agent 平台 · 会话 {sessionId}</p>
      </header>

      <div className="mb-6">
        <AgentWorkflowCanvas />
      </div>

      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <ChatPanel
          messages={messages}
          streaming={streaming}
          onSend={(text) => void send(text, sessionId)}
          onStop={stop}
        />
        <AgentTimeline />
      </div>
    </div>
  )
}
