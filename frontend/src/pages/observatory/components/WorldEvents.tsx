import { ChevronDown, ChevronUp, Feather, ScrollText } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { CREATOR_EYEBROW, CREATOR_ICON_BUTTON } from '@/constants/creator-theme'
import type { EventRecord } from '@/utils/worldPresentation'

interface Props {
  events: EventRecord[]
  open: boolean
  onToggle: () => void
  characterCount: number
  relationshipCount: number
  chapterCount: number
}

/** 画布底部：世界统计 + 事件流。收起时只留事件流。 */
export function WorldEvents({
  events,
  open,
  onToggle,
  characterCount,
  relationshipCount,
  chapterCount,
}: Props) {
  const panelBase =
    'rounded border border-[#b1946347] bg-[#0c171de8] backdrop-blur-lg'

  return (
    <section
      className={`absolute right-[100px] bottom-[22px] left-7 gap-3.5 max-[1100px]:right-[25px] max-[760px]:relative max-[760px]:inset-x-auto max-[760px]:bottom-auto max-[760px]:mx-3.5 max-[760px]:mb-5 max-[760px]:flex max-[760px]:flex-col ${
        open
          ? 'grid grid-cols-[220px_minmax(0,1fr)] max-[1100px]:grid-cols-1'
          : 'grid grid-cols-1'
      }`}
      aria-label="世界记录"
    >
      {open && (
        <div className={`${panelBase} px-[18px] py-[23px] max-[1100px]:hidden max-[760px]:block!`}>
          <p className={CREATOR_EYEBROW}>此间万象</p>
          <div className="my-4 flex justify-between [&>span]:flex [&>span]:flex-col [&>span]:gap-[7px] [&>span]:text-[10px] [&>span]:text-[#b8b7a7] [&_b]:font-serif [&_b]:text-[32px] [&_b]:font-normal [&_b]:text-[#ecdfc7]">
            <span>
              <b>{characterCount}</b>众生
            </span>
            <span>
              <b>{relationshipCount}</b>羁绊
            </span>
            <span>
              <b>{chapterCount}</b>章节记录
            </span>
          </div>
          <small className="text-[10px] tracking-[1px] text-[#97a09a]">
            静观天地，等待下一次因果。
          </small>
        </div>
      )}

      <div className={`${panelBase} min-w-0 overflow-hidden`}>
        <header
          className={`flex items-center justify-between px-5 py-2.5 ${
            open ? 'border-b border-[#b1946328]' : ''
          }`}
        >
          <h2 className="flex items-center gap-2.5 text-sm font-normal tracking-[2px] text-[#dfc49b] max-[760px]:text-xs max-[760px]:tracking-[1px] [&>span]:font-serif [&>span]:text-[11px] [&>span]:text-[#acb1a4]">
            <ScrollText size={17} aria-hidden /> 世界留下的足迹 <span>{events.length}</span>
          </h2>
          <Button
            variant="plain"
            className={CREATOR_ICON_BUTTON}
            aria-label={open ? '收起事件面板' : '展开事件面板'}
            aria-expanded={open}
            onClick={onToggle}
          >
            {open ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </Button>
        </header>

        {open && (
          <div
            className="h-[146px] overflow-y-auto px-5 py-[7px] [scrollbar-color:#685f4b_transparent] [scrollbar-width:thin] max-[760px]:h-[170px] max-[760px]:px-3.5 [&_li>div]:min-w-0 [&_li>div]:flex-1 [&_li]:flex [&_li]:items-start [&_li]:gap-3 [&_li]:border-b [&_li]:border-[#ffffff08] [&_li]:py-3 [&_li]:max-[760px]:gap-2 [&_p]:mt-1 [&_p]:mb-0 [&_p]:text-xs [&_p]:leading-[1.7] [&_p]:text-[#bbc0b7] [&_strong]:text-xs [&_strong]:font-normal [&_strong]:text-[#d1bd9e] [&_time]:mt-1 [&_time]:text-[10px] [&_time]:whitespace-nowrap [&_time]:text-[#969f9c] [&_time]:max-[760px]:text-[9px] [&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0"
          >
            {events.length ? (
              <ul>
                {events.map((event) => (
                  <li key={event.id}>
                    <span className="mt-[7px] size-[5px] shrink-0 rotate-45 border border-[#d8b582]" />
                    <div>
                      <strong>{event.description}</strong>
                      <p>
                        {event.participants.join('、') || '众生'}
                        {event.reactions.length > 0 && ` · ${event.reactions.length} 次行动`}
                      </p>
                    </div>
                    <time dateTime={event.recordedAt}>
                      {new Date(event.recordedAt).toLocaleDateString('zh-CN')}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="flex min-h-[124px] items-center justify-center gap-4 text-xs text-[#c8b693]">
                <Feather size={20} aria-hidden />
                <span>
                  山河静默，故事尚未发生。
                  <small className="mt-2.5 block text-[10px] text-[#9ca9a7]">
                    已提交的世界事件，会留在这里。
                  </small>
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
