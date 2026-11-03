import { Activity, Compass, Fingerprint } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Character, StoryEvent } from '@/types/domain'

const PANEL = 'min-w-0 rounded border border-[#c9a66e29] bg-[#10212680] p-5'
const TITLE = 'mb-5 flex items-center gap-2 text-sm tracking-[2px] text-[#e0c591]'
const TERM = 'text-xs text-[#83968c]'
const VALUE = 'm-0 text-xs leading-6 text-[#c9c8b5] wrap-anywhere'

export function ArchiveOverview({ character, events, worldId }: { character: Character; events: StoryEvent[]; worldId: string }) {
  const recent = events.filter((event) => event.participants.includes(character.id))
    .sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 4)
  const personality = character.personality
  return (
    <div className="grid grid-cols-3 gap-4 max-[1100px]:grid-cols-2 max-[700px]:grid-cols-1">
      <section className={PANEL}>
        <h2 className={TITLE}><Fingerprint size={15} aria-hidden />人格底色</h2>
        <div className="mb-6 flex flex-wrap gap-2">
          {personality?.traits.length ? personality.traits.map((trait, index) => <span key={`${trait}-${index}`} className="rounded-sm border border-[#c9a66e30] bg-[#c9a66e0c] px-2.5 py-1 text-xs text-[#cbb68d]">{trait}</span>) : <p className={TERM}>性格尚未记载</p>}
        </div>
        <dl className="grid grid-cols-[54px_minmax(0,1fr)] gap-x-3 gap-y-4">
          <dt className={TERM}>信念</dt><dd className={VALUE}>{personality?.beliefs.join('、') || '未记载'}</dd>
          <dt className={TERM}>价值观</dt><dd className={VALUE}>{personality?.values.join('、') || '未记载'}</dd>
          <dt className={TERM}>出身</dt><dd className={VALUE}>{character.identity?.origin || '未记载'}</dd>
        </dl>
      </section>
      <section className={PANEL}>
        <h2 className={TITLE}><Compass size={15} aria-hidden />当前状态</h2>
        <dl className="grid grid-cols-[54px_minmax(0,1fr)] gap-x-3 gap-y-4">
          <dt className={TERM}>情绪</dt><dd className={VALUE}>{character.emotion_state?.primary_emotion || '未记载'}</dd>
          <dt className={TERM}>健康</dt><dd className={VALUE}>{character.runtime_state?.health ?? '未记载'}</dd>
          <dt className={TERM}>立场</dt><dd className={VALUE}>{character.identity?.public_identity || '未记载'}</dd>
          <dt className={TERM}>目标</dt><dd className={VALUE}>{character.goals.length ? <ul className="m-0 list-none space-y-2 p-0">{character.goals.map((goal, index) => <li key={index}><span className="mr-2 text-[10px] text-[#998d72]">{goal.type === 'long' ? '长期' : '短期'}</span>{goal.description}</li>)}</ul> : '尚无目标'}</dd>
        </dl>
      </section>
      <section className={`${PANEL} max-[1100px]:col-span-2 max-[700px]:col-span-1`}>
        <h2 className={TITLE}><Activity size={15} aria-hidden />最近动态</h2>
        {recent.length ? <ol className="m-0 list-none space-y-5 border-l border-[#c9a66e38] py-1 pl-4">{recent.map((event) => {
          const date = new Date(event.created_at)
          return <li key={event.id} className="relative before:absolute before:top-2 before:-left-[19px] before:size-[5px] before:rounded-full before:bg-[#d2af72]">
            <p className="m-0 text-xs leading-6 text-[#c9c8b5]">{typeof event.trigger.description === 'string' ? event.trigger.description : '未记录事件描述'}</p>
            <time dateTime={event.created_at} className="mt-1 block text-[10px] text-[#829288]">{Number.isNaN(date.getTime()) ? '记录时间未明' : date.toLocaleString('zh-CN')}</time>
          </li>
        })}</ol> : <p className="text-xs leading-7 text-[#83968c]">尚无涉及此人的已保存事件。</p>}
        <Link to={`/worlds/${worldId}/events`} className="mt-6 inline-block text-[11px] text-[#c2a575] hover:text-[#ead3a8]">前往天机录 →</Link>
      </section>
    </div>
  )
}
