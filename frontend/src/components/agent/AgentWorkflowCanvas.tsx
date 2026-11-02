import { useNodeList } from '@/stores/selectors'
import type { AgentNode } from '@/types/agent'

import { AgentNodeCard } from './AgentNodeCard'

/** 占位 Leader 节点：尚未收到任何事件时展示，保证画布不空。 */
const PLACEHOLDER_LEADER: AgentNode = {
  id: '__leader__',
  name: 'Myriad Team',
  role: 'leader',
  status: 'idle',
  lastEvent: null,
  toolName: null,
  updatedAt: 0,
}

/**
 * Agent 工作流画布：Leader 在上、成员在下，用竖线 + 母线连接。
 * 成员未接入（MEMBERS 为空）时渲染虚线 ghost 节点做优雅降级。
 */
export function AgentWorkflowCanvas() {
  const nodes = useNodeList()
  const leaders = nodes.filter((n) => n.role === 'leader')
  const members = nodes.filter((n) => n.role === 'member')
  // 无任何节点时用占位 Leader，避免画布空白
  const displayLeaders = leaders.length > 0 ? leaders : [PLACEHOLDER_LEADER]

  return (
    <section className="rounded-[4px] border border-[#c9a66e2e] bg-[#111c21] p-4">
      <h2 className="mb-3 text-sm tracking-[3px] text-[#c5bda9]">Agent 工作流</h2>

      <div className="flex flex-col items-center">
        <div className="flex flex-wrap justify-center gap-3">
          {displayLeaders.map((n) => (
            <AgentNodeCard key={n.id} node={n} />
          ))}
        </div>

        {/* Leader → 成员的连接线（竖线 + 母线） */}
        <div className="h-5 w-px bg-[#c9a66e38]" />
        <div className="h-px w-2/3 bg-[#c9a66e38]" />

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {members.length > 0 ? (
            members.map((n) => <AgentNodeCard key={n.id} node={n} />)
          ) : (
            <div className="rounded-[3px] border border-dashed border-[#60727356] px-4 py-2 text-center text-[11px] leading-5 text-[#8e9a95]">
              等待成员接入
              <br />
              (MEMBERS 为空)
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
