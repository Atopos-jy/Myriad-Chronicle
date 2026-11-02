import { useTimeline } from '@/stores/selectors'

const EVENT_ITEM = 'rounded-[3px] px-3 py-2 text-xs '

/** 日志面板：展示 SSE 事件流（逐 token 的 RunContent 已在 store 里合并）。 */
export function AgentTimeline() {
  const timeline = useTimeline()

  return (
    <aside className="rounded-[4px] border border-[#c9a66e2e] bg-[#111c21] p-4">
      <h2 className="mb-3 text-sm tracking-[3px] text-[#c5bda9]">
        事件流 <span className="text-[#8e9a95]">({timeline.length})</span>
      </h2>

      {timeline.length === 0 ? (
        <p className="text-xs text-[#8e9a95]">暂无事件。发送消息后这里会实时刷新。</p>
      ) : (
        <ol className="max-h-[28rem] space-y-2 overflow-y-auto">
          {timeline.map((item) => (
            <li
              key={item.id}
              className={
                EVENT_ITEM +
                (item.error
                  ? 'border border-[#aa6a575b] bg-[#aa6a5710] text-[#e2b8a4]'
                  : item.event === 'ToolCallStarted' || item.event === 'ToolCallCompleted'
                    ? 'border border-[#c9a66e4d] bg-[#c9a66e12] text-[#dcc8a6]'
                    : 'bg-[#ffffff05] text-[#b3bcb4]')
              }
            >
              <span className="mr-2 font-mono text-[10px] text-[#7d8783]">#{item.seq}</span>
              <span className="mr-2 font-mono text-[10px] text-[#9ba5a4]">{item.agentName}</span>
              {item.event && (
                <span className="mr-2 rounded-[2px] border border-[#60727356] px-1 text-[10px]">
                  {item.event}
                </span>
              )}
              {item.toolName && <span className="mr-2 text-[10px]">工具: {item.toolName}</span>}
              <span className="break-words">
                {item.event === 'RunContent'
                  ? `生成中… 已接收 ${item.content.length} 字`
                  : (item.error ?? item.content)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </aside>
  )
}
