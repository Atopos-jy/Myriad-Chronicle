import { ScrollText, Users, MessagesSquare } from 'lucide-react'
import type { EventRecord } from '@/utils/worldPresentation'

export function EventHeader({ records }: { records: EventRecord[] }) {
  const stats = [
    { label: '已载入事件', value: records.length, icon: ScrollText },
    { label: '涉及人物', value: new Set(records.flatMap((record) => record.participants)).size, icon: Users },
    { label: '已记行动', value: records.reduce((sum, record) => sum + record.reactions.length, 0), icon: MessagesSquare },
  ]
  return (
    <header className="relative isolate mb-6 flex min-h-[174px] flex-wrap items-center justify-between gap-6 overflow-hidden border-b border-[#c9a66e38] px-7 py-7 max-[640px]:px-4">
      <img src="/images/characters/archive-landscape.webp" alt="" className="pointer-events-none absolute inset-0 -z-20 size-full object-cover object-center opacity-50" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#08171d] via-[#08171dbb] to-[#08171d50]" />
      <div>
        <h1 className="m-0 flex items-center gap-3 text-[36px] font-medium tracking-[7px] text-[#eed8aa]">天机录<span className="rounded-sm bg-[#963e31] px-1 py-1.5 text-[10px] tracking-[1px] text-[#f0cfad] [writing-mode:vertical-rl]">因果</span></h1>
        <p className="mt-3 mb-0 text-xs tracking-[2px] text-[#b5b7a3]">观世间运行之机，录万象演化之事。</p>
      </div>
      <dl className="m-0 grid grid-cols-3 gap-3 max-[640px]:w-full max-[640px]:gap-2">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="min-w-[100px] rounded border border-[#c9a66e40] bg-[#08191db3] px-4 py-3 text-center max-[640px]:min-w-0 max-[640px]:px-2">
            <dt className="text-[11px] tracking-[1px] text-[#ac9e80]">{label}</dt>
            <dd className="m-0 mt-2 flex items-center justify-center gap-2 text-[27px] leading-none text-[#e9ca92]"><Icon size={19} strokeWidth={1.3} aria-hidden />{value}</dd>
          </div>
        ))}
      </dl>
    </header>
  )
}
