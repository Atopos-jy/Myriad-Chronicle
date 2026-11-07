import { useMemo, useState } from 'react'
import { PageContainer } from '@/components/ui/PageContainer'
import { Button } from '@/components/ui/Button'
import { CREATOR_OUTLINE_BUTTON } from '@/constants/creator-theme'
import { useEventHistory } from '@/hooks/useEventHistory'
import { useWorldWorkspace } from '@/layouts/world-workspace-context'
import { eventRecords } from '@/utils/worldPresentation'
import { EventHeader } from './components/EventHeader'
import { EventFilters } from './components/EventFilters'
import { EventList } from './components/EventList'
import { EventDetail } from './components/EventDetail'

export function WorldEventsPage() {
  const { world, chapters, characters, events, loading } = useWorldWorkspace()
  const history = useEventHistory(world.id, events)
  const [query, setQuery] = useState('')
  const [name, setName] = useState('')
  const [type, setType] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const records = useMemo(
    () => eventRecords(history.events, chapters, characters),
    [history.events, chapters, characters],
  )
  const visible = records.filter((record) => {
    if (type && record.type !== type) return false
    if (name && !record.participants.includes(name)) return false
    const keyword = query.trim().toLowerCase()
    return !keyword || [record.description, record.chapterTitle ?? '', ...record.participants,
      ...record.reactions.map((reaction) => `${reaction.character_name} ${reaction.action}`),
    ].join(' ').toLowerCase().includes(keyword)
  })
  // 从当前结果取详情，刷新或筛选后不保留失效的事件对象。
  const selected = visible.find((record) => record.id === selectedId) ?? visible[0] ?? null
  const names = [...new Set(records.flatMap((record) => record.participants))]
  const clearFilters = () => {
    setQuery('')
    setName('')
    setType('')
  }

  return (
    <PageContainer className="py-7 max-[760px]:py-5">
      <EventHeader records={records} />
      <EventFilters query={query} name={name} type={type} names={names}
        types={[...new Set(records.map((record) => record.type))]}
        onQuery={setQuery} onName={setName} onType={setType} />
      <div className="mb-5 flex flex-wrap justify-between gap-2 border-b border-[#c9a66e20] pb-3 text-[11px] text-[#8d9b94]">
        <span aria-live="polite">已载入 {records.length} 条记录 · 筛选结果 {visible.length} 条</span>
        <span>按保存时间倒序 · 非世界历法</span>
      </div>
      <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-start gap-6 max-[1050px]:grid-cols-1">
        <EventList records={visible} selectedId={selected?.id ?? null} loading={loading}
          filtering={Boolean(query.trim() || name || type)} total={records.length}
          onSelect={setSelectedId} onClear={clearFilters} />
        <EventDetail record={selected} worldId={world.id} characters={characters} />
      </div>
      <p className="mt-5 mb-0 text-[11px] leading-6 text-[#82928c]">此处收录已提交的世界事实及随事件保存的角色行动；被规则拒绝的请求不列入事实记录。</p>
      {history.error && <p role="alert" className="mt-4 text-sm text-[#f2a39a]">{history.error}</p>}
      {history.hasMore && <Button variant="plain" className={CREATOR_OUTLINE_BUTTON + ' mt-4'} loading={history.loading} onClick={() => void history.loadOlder()}>载入更早事件</Button>}
    </PageContainer>
  )
}
