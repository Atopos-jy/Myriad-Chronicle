import type { AgentNode } from '../types/agent'

interface Props {
  node: AgentNode
}

/** 节点状态 → Tailwind 类映射（活动态带呼吸动画）。 */
const STATUS_CLASS: Record<AgentNode['status'], string> = {
  idle: 'border-stone-300 bg-white text-stone-500',
  active: 'border-amber-400 bg-amber-50 text-amber-800 animate-pulse',
  done: 'border-emerald-400 bg-emerald-50 text-emerald-800',
  error: 'border-red-400 bg-red-50 text-red-700',
}

/** 画布上的单个 Agent 节点卡片（纯展示）。 */
export function AgentNodeCard({ node }: Props) {
  return (
    <div
      className={`min-w-40 rounded border px-3 py-2 text-center shadow-sm ${STATUS_CLASS[node.status]}`}
    >
      <div className="text-sm font-medium">{node.name}</div>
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
