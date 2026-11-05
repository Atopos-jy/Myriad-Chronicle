import { ScrollText } from 'lucide-react'
import { EVENT_TYPE_LABEL } from '@/types/domain'
import type { EventRecord } from '@/utils/worldPresentation'
import { savedTime } from '../presentation'

interface Props {
  record: EventRecord
  index: number
}

export function TimelineNode({ record, index }: Props) {
  const above = index % 2 === 0
  return (
    <li className="relative h-full w-[240px] shrink-0">
      <span aria-hidden className={`absolute left-1/2 h-9 w-px bg-[#d2ae72] ${above ? 'bottom-1/2 mb-4' : 'top-1/2 mt-4'}`} />
      <div className={`absolute right-3 left-3 rounded border border-[#c9a66e55] bg-[#0b1c20eb] px-3 py-3 ${above ? 'bottom-[calc(50%+52px)]' : 'top-[calc(50%+52px)]'}`}>
        <span className="mb-1.5 block text-[10px] tracking-[1px] text-[#a89b7d]">{EVENT_TYPE_LABEL[record.type] ?? record.type}</span>
        <span title={record.description} className="line-clamp-2 text-sm leading-6 text-[#e8d0a3]">{record.description}</span>
        <span className="mt-2 block text-[10px] leading-5 text-[#a0ad9e]">保存于 {savedTime(record.recordedAt)}</span>
      </div>
      <span aria-hidden className="absolute top-1/2 left-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#c9a66eaa] bg-[#102125] text-[#e3bd7f]">
        <ScrollText size={16} strokeWidth={1.4} />
      </span>
    </li>
  )
}
