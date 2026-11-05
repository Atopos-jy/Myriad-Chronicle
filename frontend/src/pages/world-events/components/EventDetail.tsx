import { BookOpen, Clock3, ScrollText, Users, MessagesSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EVENT_TYPE_LABEL, type Character } from '@/types/domain'
import type { EventRecord } from '@/utils/worldPresentation'
import { recordedTime } from '../presentation'

interface Props {
  record: EventRecord | null
  worldId: string
  characters: Character[]
}

const SECTION_TITLE = 'mb-3 flex items-center gap-2 text-sm font-normal tracking-[2px] text-[#d6b782]'
const PERSON_LINK = 'rounded-full border border-[#c9a66e25] bg-[#c9a66e10] px-3 py-1 text-xs text-[#d5c5a2] hover:border-[#c9a66e88] hover:text-[#efd9ae] focus-visible:outline-2 focus-visible:outline-[#dfbc81]'

export function EventDetail({ record, worldId, characters }: Props) {
  return (
    <section id="event-detail" aria-label="事件详情" className="sticky top-5 scroll-mt-5 rounded border border-[#c9a66e60] bg-[#0a1c20e6] px-6 py-6 max-[1050px]:static max-[600px]:px-4">
      {!record ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center text-center text-[#8d9b94]">
          <ScrollText size={28} strokeWidth={1.2} aria-hidden />
          <h2 className="mt-4 text-lg font-normal tracking-[3px] text-[#c8b48e]">静候天机</h2>
          <p className="text-xs leading-6">有事件记录后，在左侧选择一条查阅详情。</p>
        </div>
      ) : (
        <>
          <header className="border-b border-[#c9a66e25] pb-5">
            <p className="m-0 text-[10px] tracking-[3px] text-[#958b73]">天机录 · 事实档案</p>
            <h2 className="mt-3 mb-3 text-xl font-normal leading-9 tracking-[2px] text-[#ecd3a2] wrap-anywhere">{record.description}</h2>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#abac96]">
              <span className="rounded bg-[#c9a66e20] px-2 py-1 text-[#d9bd8d]">{EVENT_TYPE_LABEL[record.type] ?? record.type}</span>
              <span className="inline-flex items-center gap-1.5"><Clock3 size={12} aria-hidden />保存于 {recordedTime(record.recordedAt)}</span>
            </div>
          </header>
          <section className="mt-5">
            <h3 className={SECTION_TITLE}><BookOpen size={15} aria-hidden />事件描述</h3>
            <p className="m-0 whitespace-pre-wrap text-[13px] leading-7 text-[#c1c5b3] wrap-anywhere">{record.description}</p>
          </section>
          <section className="mt-6">
            <h3 className={SECTION_TITLE}><Users size={15} aria-hidden />参与人物</h3>
            {record.participants.length ? <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {record.participants.map((name, index) => {
                // 名称来自既有事件视图；重名时不猜测人物 ID。
                const matches = characters.filter((character) => character.name === name)
                const character = matches.length === 1 ? matches[0] : undefined
                return <li key={`${name}-${index}`}>{character ? <Link className={PERSON_LINK} to={`/worlds/${worldId}/characters/${character.id}`}>{name}</Link> : <span className="inline-block rounded-full border border-[#c9a66e25] px-3 py-1 text-xs text-[#a9b1a1]">{name}</span>}</li>
              })}
            </ul> : <p className="text-xs text-[#8d9b94]">未登记参与人物。</p>}
          </section>
          <section className="mt-6 border-t border-[#c9a66e20] pt-5">
            <h3 className={SECTION_TITLE}><MessagesSquare size={15} aria-hidden />已记行动<span className="text-[11px] tracking-normal text-[#8d9b94]">{record.reactions.length} 次</span></h3>
            {record.reactions.length ? <ol className="m-0 list-none space-y-3 p-0">
              {record.reactions.map((reaction, index) => (
                <li key={`${reaction.character_id}-${index}`} className="rounded border border-[#c9a66e25] bg-[#c9a66e05] p-3.5">
                  <p className="m-0 text-xs text-[#d6bc8f]">{reaction.character_name}</p>
                  <p className="mt-2 mb-0 whitespace-pre-wrap text-[13px] leading-7 text-[#b9c0af] wrap-anywhere">{reaction.action}</p>
                  {reaction.dialogue && <blockquote className="mx-0 mt-3 mb-0 border-l border-[#b96a4d88] pl-3 text-xs leading-6 text-[#b5ab96] wrap-anywhere">「{reaction.dialogue}」</blockquote>}
                </li>
              ))}
            </ol> : <p className="text-xs leading-6 text-[#8d9b94]">该事件尚未记录角色行动。</p>}
          </section>
          <footer className="mt-6 border-t border-[#c9a66e20] pt-4 text-[11px] leading-6 text-[#8d9b94]">
            <p className="m-0 flex items-center gap-2"><BookOpen size={13} aria-hidden />关联章节：{record.chapterTitle ?? '未关联章节'}</p>
            <p className="mt-2 mb-0">以上时间为记录保存时间；世界发生时间与地点未单独记录。</p>
          </footer>
        </>
      )}
    </section>
  )
}
