import { ChevronLeft, ChevronRight, ScrollText } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EVENT_TYPE_LABEL } from '@/types/domain'
import type { EventRecord } from '@/utils/worldPresentation'
import { recordedTime } from '../presentation'

interface Props {
  records: EventRecord[]
  selectedId: string | null
  loading: boolean
  filtering: boolean
  total: number
  onSelect: (id: string) => void
  onClear: () => void
}

const PAGE_SIZE = 6
const PAGE_BUTTON = 'grid size-8 place-items-center rounded border border-[#c9a66e40] text-[#d8bd8f] hover:bg-[#c9a66e15] focus-visible:outline-2 focus-visible:outline-[#dfbc81]'

export function EventList({ records, selectedId, loading, filtering, total, onSelect, onClear }: Props) {
  const pageCount = Math.ceil(records.length / PAGE_SIZE)
  const selectedIndex = records.findIndex((record) => record.id === selectedId)
  const currentPage = Math.floor(Math.max(0, selectedIndex) / PAGE_SIZE)
  const pageRecords = records.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
  const changePage = (next: number) => {
    const first = records[next * PAGE_SIZE]
    if (first) onSelect(first.id)
  }
  const selectRecord = (id: string) => {
    onSelect(id)
    if (window.matchMedia('(max-width: 1050px)').matches) {
      requestAnimationFrame(() => document.getElementById('event-detail')?.scrollIntoView({ block: 'start' }))
    }
  }

  if (!records.length) return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded border border-dashed border-[#c9a66e38] px-5 py-12 text-center text-[#b5a78f]">
      <ScrollText size={30} strokeWidth={1.2} aria-hidden />
      <h2 className="mt-5 text-lg font-normal tracking-[2px]">{loading ? '正在读取天机…' : total ? '未寻得相应记录' : '因果未起，天机待录'}</h2>
      <p className="mt-1 text-xs leading-6 text-[#8d9b94]" role={loading ? 'status' : undefined}>{loading ? '请稍候，正在读取世界已保存的事件。' : total ? '调整类型、人物或搜索词，再次查阅。' : '世界中已保存的事实事件，将在此留下记录。'}</p>
      {filtering && <Button variant="plain" className="mt-3 rounded border border-[#c9a66e55] px-4 py-2 text-xs text-[#dfc497]" onClick={onClear}>清除事件筛选</Button>}
    </div>
  )

  return (
    <section aria-label="事件记录列表" aria-busy={loading}>
      <ol className="m-0 list-none space-y-3 p-0">
        {pageRecords.map((record) => (
          <li key={record.id} className="relative grid grid-cols-[76px_minmax(0,1fr)] gap-3 max-[600px]:grid-cols-[58px_minmax(0,1fr)]">
            <div className="relative border-l border-[#c9a66e35] py-4 pl-3 text-[#bda57e]">
              <span aria-hidden className={`absolute top-6 -left-1 size-2 rotate-45 border border-[#e3bf81] ${selectedId === record.id ? 'bg-[#e3bf81] shadow-[0_0_8px_#c9a66e66]' : 'bg-[#6f786b]'}`} />
              <time dateTime={Number.isNaN(Date.parse(record.recordedAt)) ? undefined : record.recordedAt} className="block text-[11px] leading-5 wrap-anywhere">{recordedTime(record.recordedAt, 'date')}</time>
              <span className="mt-1 block text-[10px] text-[#89988e]">{recordedTime(record.recordedAt, 'time')}</span>
            </div>
            <Button variant="plain" onClick={() => selectRecord(record.id)} aria-pressed={selectedId === record.id} aria-controls="event-detail"
              className={`flex w-full items-start gap-4! rounded border p-4 text-left whitespace-normal transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfbc81] ${selectedId === record.id ? 'border-[#d3ac70] bg-[#c9a66e12] shadow-[inset_0_0_20px_#c9a66e10]' : 'border-[#c9a66e20] bg-[#0c2023a6] hover:border-[#c9a66e66]'}`}>
              <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded border border-[#c9a66e50] text-[#d6b27a] max-[600px]:hidden"><ScrollText size={25} strokeWidth={1.2} /></span>
              <span className="block min-w-0 flex-1">
                <span className="mb-2 flex flex-wrap items-center gap-2 text-[10px] text-[#a7aa97]">
                  <span className="rounded bg-[#c9a66e20] px-2 py-0.5 text-[#d4ba8e]">{EVENT_TYPE_LABEL[record.type] ?? record.type}</span>
                  <span className="truncate">{record.chapterTitle ?? '未关联章节'}</span>
                </span>
                <span className="line-clamp-2 text-[16px] leading-7 tracking-[1px] text-[#e6cf9e]">{record.description}</span>
                <span className="mt-2 block truncate text-[11px] text-[#9ca99f]">参与者：{record.participants.join('、') || '未登记'}</span>
                {record.reactions[0] && <span className="mt-1 line-clamp-1 text-[11px] text-[#85978e]">{record.reactions[0].character_name}：{record.reactions[0].action}</span>}
              </span>
            </Button>
          </li>
        ))}
      </ol>
      {pageCount > 1 && <nav aria-label="事件列表分页" className="mt-6 flex items-center justify-center gap-4 text-xs text-[#b5a78f]">
        <Button variant="plain" className={PAGE_BUTTON} aria-label="上一页事件" disabled={currentPage === 0} onClick={() => changePage(currentPage - 1)}><ChevronLeft size={15} /></Button>
        <span aria-live="polite">{currentPage + 1} / {pageCount}</span>
        <Button variant="plain" className={PAGE_BUTTON} aria-label="下一页事件" disabled={currentPage + 1 >= pageCount} onClick={() => changePage(currentPage + 1)}><ChevronRight size={15} /></Button>
      </nav>}
    </section>
  )
}
