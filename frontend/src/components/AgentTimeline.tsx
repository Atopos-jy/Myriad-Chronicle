import { useTimeline } from '../stores/selectors'

/** 日志面板：展示 SSE 事件流（逐 token 的 RunContent 已在 store 里合并）。 */
export function AgentTimeline() {
  const timeline = useTimeline()

  return (
    <aside className="rounded border border-stone-200 bg-white/60 p-4">
      <h2 className="mb-3 text-sm tracking-wider text-stone-500">
        事件流 <span className="text-stone-400">({timeline.length})</span>
      </h2>

      {timeline.length === 0 ? (
        <p className="text-xs text-stone-400">暂无事件。发送消息后这里会实时刷新。</p>
      ) : (
        <ol className="max-h-[28rem] space-y-2 overflow-y-auto">
          {timeline.map((item) => (
            <li
              key={item.id}
              className={
                'rounded px-3 py-2 text-xs ' +
                (item.error
                  ? 'bg-red-50 text-red-700'
                  : item.event === 'ToolCallStarted' || item.event === 'ToolCallCompleted'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-stone-50 text-stone-600')
              }
            >
              <span className="mr-2 font-mono text-[10px] text-stone-400">#{item.seq}</span>
              <span className="mr-2 font-mono text-[10px] text-stone-500">{item.agentName}</span>
              {item.event && (
                <span className="mr-2 rounded bg-stone-200 px-1 text-[10px]">{item.event}</span>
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
