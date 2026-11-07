import { CircleHelp, Swords, UserRound } from 'lucide-react'
import type { Chapter, ChapterNovel } from '@/types/domain'

export function ReaderCausality({ chapter, novel }: { chapter: Chapter | null; novel: ChapterNovel | null }) {
  return (
    <aside aria-label="本章因果" className="min-h-[70dvh] border-l border-[#ccd2ce] px-7 pt-2 max-[1100px]:min-h-0 max-[1100px]:border-t max-[1100px]:border-l-0 max-[1100px]:px-0 max-[1100px]:pt-7">
      <h2 className="m-0 border-b border-[#d2d7d3] pb-5 text-2xl font-semibold tracking-[3px] text-[#303932]">本章因果</h2>
      <section className="border-b border-[#d2d7d3] py-6">
        <h3 className="m-0 flex items-center gap-3 text-base font-medium text-[#3a443c]"><Swords size={20} strokeWidth={1.3} className="text-[#997d72]" aria-hidden />关键事件</h3>
        {novel?.sources.length ? <ul className="mt-4 list-disc space-y-2 pl-4 text-sm leading-7 text-[#56615a]">
          {novel.sources.map((source) => <li key={source.id}>{source.description}</li>)}
        </ul> : <p className="mt-4 mb-0 text-sm leading-8 text-[#89938b]">{chapter ? '本章尚未提供正文对应的事实来源。' : '尚无篇目可供追溯。'}</p>}
      </section>
      <section className="border-b border-[#d2d7d3] py-6">
        <h3 className="m-0 flex items-center gap-3 text-base font-medium text-[#3a443c]"><UserRound size={20} strokeWidth={1.3} className="text-[#b06a59]" aria-hidden />人物变化</h3>
        <p className="mt-4 mb-0 text-sm leading-8 text-[#89938b]">尚无本章人物变化记录。</p>
      </section>
      <section className="border-b border-[#d2d7d3] py-6">
        <h3 className="m-0 flex items-center gap-3 text-base font-medium text-[#3a443c]"><CircleHelp size={20} strokeWidth={1.3} className="text-[#b06a59]" aria-hidden />未解伏笔</h3>
        {novel?.unresolved_hooks.length ? <ul className="mt-4 list-disc space-y-2 pl-4 text-sm leading-7 text-[#56615a]">
          {novel.unresolved_hooks.map((hook, index) => <li key={index}>{hook}</li>)}
        </ul> : <p className="mt-4 mb-0 text-sm leading-8 text-[#89938b]">尚无已保存的伏笔记录。</p>}
      </section>
    </aside>
  )
}
