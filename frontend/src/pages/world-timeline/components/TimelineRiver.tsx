import { useRef, type PointerEvent } from 'react'
import { History } from 'lucide-react'
import type { EventRecord } from '@/utils/worldPresentation'
import { savedTime } from '../presentation'
import { TimelineNode } from './TimelineNode'

interface Props {
  records: EventRecord[]
  createdAt: string
}

const SPACING = 240
const ORIGIN_WIDTH = 140

export function TimelineRiver({ records, createdAt }: Props) {
  const drag = useRef<{ id: number; x: number; left: number } | null>(null)
  const pointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    drag.current = { id: event.pointerId, x: event.clientX, left: event.currentTarget.scrollLeft }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const pointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    if (!start || start.id !== event.pointerId || event.buttons !== 1) return
    event.currentTarget.scrollLeft = start.left - (event.clientX - start.x)
    event.preventDefault()
  }
  const pointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    drag.current = null
  }

  return (
    <div role="region" aria-label="事件时间线，可横向拖动或使用左右方向键滚动" tabIndex={0}
      className="overflow-x-auto overscroll-x-contain select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#dfbc81]"
      onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={() => { drag.current = null }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          event.currentTarget.scrollBy({ left: event.key === 'ArrowLeft' ? -SPACING : SPACING, behavior: 'instant' })
        }
      }}>
      <div className="relative h-dvh min-h-[420px] min-w-full" style={{ width: ORIGIN_WIDTH + records.length * SPACING + 60 }}>
        <div aria-hidden className="pointer-events-none absolute top-1/2 right-[30px] left-[70px] h-px bg-[#dfbb7e] shadow-[0_0_7px_#dbad6066]" />
        <div className="absolute top-1/2 left-8 w-[76px] -translate-y-5 text-center">
          <span aria-hidden className="mx-auto grid size-10 place-items-center rounded-full border border-[#cfad70] bg-[#102125] text-[#e3bd7f]"><History size={19} strokeWidth={1.3} /></span>
          <p className="mt-3 mb-1 text-xs tracking-[2px] text-[#dfc597]">世界建立</p>
          <p className="m-0 text-[10px] leading-5 text-[#aab09d]">{savedTime(createdAt)}</p>
        </div>
        <ol className="m-0 flex h-full list-none p-0 pl-[140px]">
          {records.map((record, index) => <TimelineNode key={record.id} record={record} index={index} />)}
        </ol>
        {!records.length && <p className="absolute top-[calc(50%+52px)] right-5 left-[140px] text-center text-xs leading-7 text-[#b0b8a8]" role="status">尚无已保存的事实事件</p>}
      </div>
    </div>
  )
}
