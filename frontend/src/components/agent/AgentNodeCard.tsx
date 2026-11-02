import type { AgentNode } from '@/types/agent'

interface Props {
  node: AgentNode
}

/** 节点状态 → Tailwind 类映射（活动态带呼吸动画）。 */
const STATUS_CLASS: Record<AgentNode['status'], string> = {
  idle: 'border-[#60727356] bg-[#0c151a] text-[#9ba5a4]',
  active: 'border-[#d9b783] bg-[#2c2a22] text-[#f3dfba] animate-pulse',
  done: 'border-[#7f9a7f8c] bg-[#1a2621] text-[#b7c9a8]',
  error: 'border-[#aa6a578c] bg-[#2a1a17] text-[#e2b8a4]',
}

/** 画布上的单个 Agent 节点卡片（纯展示）。 */
export function AgentNodeCard({ node }: Props) {
  return (
    <div
      className={`min-w-40 rounded-[3px] border px-3 py-2 text-center shadow-[0_2px_8px_-6px_#000] ${STATUS_CLASS[node.status]}`}
    >
      <div className="text-sm font-medium tracking-[1px]">{node.name}</div>
      <div className="mt-1 text-[10px] tracking-wider opacity-70">
        {node.role === 'leader' ? 'LEADER' : 'MEMBER'} · {node.status}
      </div>
      {node.toolName ? (
        <div className="mt-1 truncate text-[10px] opacity-70">工具: {node.toolName}</div>
      ) : (
        node.lastEvent && (
          <div className="mt-1 truncate text-[10px] opacity-60">{node.lastEvent}</div>
        )
      )}
    </div>
  )
}
