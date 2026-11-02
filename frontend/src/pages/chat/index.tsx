import { AgentTimeline } from '@/components/agent/AgentTimeline'
import { AgentWorkflowCanvas } from '@/components/agent/AgentWorkflowCanvas'
import { ChatPanel } from '@/components/agent/ChatPanel'
import { PageContainer } from '@/components/ui/PageContainer'
import { CREATOR_EYEBROW } from '@/constants/creator-theme'
import { useAgentStream } from '@/hooks/useAgentStream'
import { useMessages, useSessionId, useStreaming } from '@/stores/selectors'

/**
 * 对话页：Agent 工作流画布 + 对话面板 + 事件日志。
 *
 * 按设计文档归入诊断用途，不计主业务路由；视觉与造境其余页面统一为墨色底。
 */
export function ChatPage() {
  const { send, stop } = useAgentStream()
  const messages = useMessages()
  const streaming = useStreaming()
  const sessionId = useSessionId()

  return (
    <PageContainer className="pt-9 pb-14">
      <header className="mb-6 border-b border-[#c9a66e38] pb-5">
        <p className={CREATOR_EYEBROW}>
          <span aria-hidden />
          AGENT DIAGNOSTICS
        </p>
        <h1 className="mt-2 mb-0 text-[30px] font-normal tracking-[5px] text-[#f0e6d3]">万象境</h1>
        <p className="mt-2 text-xs text-[#8e9a95]">Agno 多 Agent 平台 · 会话 {sessionId}</p>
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
    </PageContainer>
  )
}

export default ChatPage
