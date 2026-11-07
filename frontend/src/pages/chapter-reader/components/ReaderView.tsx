import { useState } from 'react'
import { ArrowLeft, ArrowRight, List, Settings2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { chapterName, chapterNumber } from '@/story/presentation'
import type { Chapter, World } from '@/types/domain'
import { ReaderPanels } from './ReaderPanels'
import { ReaderCausality } from './ReaderCausality'
import { useChapterNovel } from '../useChapterNovel'

interface Props {
  world: World
  chapter: Chapter | null
  chapters: Chapter[]
  loading: boolean
  error: string | null
  onRetry: () => void
}

const FONT_SIZE = { small: 'text-[18px]', normal: 'text-[19px]', large: 'text-[20px]' } as const
const LINE_HEIGHT = { compact: 'leading-[1.9]', normal: 'leading-[2]', relaxed: 'leading-[2.1]' } as const
const SURFACE = { mist: 'bg-[#f1f2f1]', grey: 'bg-[#e6e9e7]' } as const
const HEADER_ACTION = 'inline-flex min-h-10! items-center gap-2! rounded px-3 py-2 text-sm text-[#58645f] hover:bg-[#d9dfdc] focus-visible:outline-2 focus-visible:outline-[#9c5546]'
const CHAPTER_LINK = 'inline-flex items-center gap-2 rounded-full border border-[#c9d1cb] px-5 py-2.5'

export function ReaderView({ world, chapter, chapters, loading, error, onRetry }: Props) {
  const writing = useChapterNovel(chapter?.id)
  const [panel, setPanel] = useState<'contents' | 'settings' | null>(null)
  const [fontSize, setFontSize] = useState<keyof typeof FONT_SIZE>('normal')
  const [lineHeight, setLineHeight] = useState<keyof typeof LINE_HEIGHT>('normal')
  const [surface, setSurface] = useState<keyof typeof SURFACE>('mist')
  const ordered = [...chapters].sort((a, b) => a.chapter_index - b.chapter_index)
  const index = ordered.findIndex((item) => item.id === chapter?.id)
  const previous = ordered[index - 1]
  const next = index >= 0 ? ordered[index + 1] : undefined

  return (
    <main className={`min-h-dvh text-[#303a38] [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed ${SURFACE[surface]}`}>
      <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-[#cbd2cd] px-[clamp(16px,2.5vw,48px)] py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
          <span className="text-[25px] font-semibold tracking-[3px] text-[#29312e]">万象境</span>
          <Link to={`/worlds/${world.id}`} className="inline-flex min-h-10 shrink-0 items-center gap-2 border-l border-[#ccd2ce] pl-5 text-sm text-[#515d57] hover:text-[#963e31] focus-visible:outline-2 focus-visible:outline-[#9c5546]"><ArrowLeft size={16} aria-hidden />返回世界</Link>
          <span className="max-w-[180px] truncate border-l border-[#ccd2ce] pl-5 text-sm text-[#626d65]">{world.name}</span>
          <span className="max-w-[220px] truncate border-l border-[#ccd2ce] pl-5 text-sm text-[#626d65] max-[1050px]:hidden">{chapter ? `${chapterNumber(chapter)} · ${chapterName(chapter)}` : '尚无篇目'}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <Button variant="plain" className={HEADER_ACTION} onClick={() => setPanel('contents')} aria-haspopup="dialog"><List size={18} aria-hidden />章节目录</Button>
          <Button variant="plain" className={HEADER_ACTION} onClick={() => setPanel('settings')} aria-haspopup="dialog"><Settings2 size={18} aria-hidden />阅读设置</Button>
          <span className="ml-3 border-l border-[#ccd2ce] pl-4 text-xs text-[#8b938d] max-[600px]:hidden">尚无阅读记录</span>
        </div>
      </header>
      {error && <div role="alert" className="mx-auto mt-5 flex max-w-[800px] items-center justify-between gap-4 border border-[#bc8a7c] px-4 py-3 text-xs text-[#8c493c]"><span>{error}</span><Button variant="plain" disabled={loading} onClick={onRetry}>重新读取</Button></div>}
      <div className="mx-auto grid max-w-[1420px] grid-cols-[minmax(0,1fr)_310px] items-start gap-14 px-8 pt-10 pb-10 max-[1100px]:grid-cols-1 max-[1100px]:gap-8 max-[600px]:px-5 max-[600px]:pt-7">
        <article className={`mx-auto w-full max-w-[800px] ${FONT_SIZE[fontSize]} ${LINE_HEIGHT[lineHeight]}`}>
          <header className="mb-7 text-center">
            <h1 className="m-0 text-[36px] font-semibold leading-[1.6] tracking-[4px] text-[#29312e] max-[600px]:text-[28px]">{chapter ? chapterName(chapter) : '万象史书'}</h1>
            <p className="mt-3 mb-0 text-sm tracking-[2px] text-[#78837c]">{chapter ? `${chapterNumber(chapter)} · ${world.name}` : world.name}</p>
          </header>
          <figure className="relative m-0 mb-9 aspect-[847/180] overflow-hidden rounded" aria-label="阅读页插画">
            {/* 按参考图中插画的原始区域裁切展示，排除图内文字和控件。 */}
            <img src="/images/chronicles/reader-reference.png" alt="" className="pointer-events-none absolute -top-[127.78%] -left-[28.81%] w-[197.40%] max-w-none" />
          </figure>
          {writing.novel ? (
            <section aria-label="小说正文" className="min-h-[260px] whitespace-pre-wrap text-[#303a38] wrap-anywhere">{writing.novel.chapter_text}</section>
          ) : <section className="min-h-[260px] py-6 text-center">
            <h2 className="mb-5 text-[24px] font-medium tracking-[3px] text-[#3f4841]">{chapter ? '静候此篇成文' : '卷帙未启'}</h2>
            <span aria-hidden className="mx-auto mb-7 block h-px w-12 bg-[#a85c4b]" />
            {writing.error && <p role="alert" className="text-sm text-[#8c493c]">{writing.error}</p>}
            {writing.loading ? <p role="status" className="text-sm">正在读取正文…</p> : writing.readFailed ? (
              <Button variant="ghost" onClick={writing.retryRead}>重新读取正文</Button>
            ) : chapter?.state === 'CHAPTER_END' ? (
              <Button variant="ghost" loading={writing.compiling} onClick={() => void writing.compile()}>
                {writing.error ? '重新编纂' : '编纂正文'}
              </Button>
            ) : <p className="m-0 text-[0.85em] text-[#748078]">{chapter ? '章节结算后可编纂正文。' : '此界尚未收录篇目。'}</p>}
          </section>}
          <nav aria-label="章节导航" className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#879188]">
            {previous ? <Link to={`/worlds/${world.id}/chronicles/${previous.id}`} className={CHAPTER_LINK}><ArrowLeft size={15} aria-hidden />上一章</Link> : <span className={CHAPTER_LINK + ' opacity-50'}>上一章</span>}
            <span>{chapter ? chapterNumber(chapter) : '尚无篇目'}{writing.novel ? '' : ' · 正文未成篇'}</span>
            {next ? <Link to={`/worlds/${world.id}/chronicles/${next.id}`} className={CHAPTER_LINK}>下一章<ArrowRight size={15} aria-hidden /></Link> : <span className={CHAPTER_LINK + ' opacity-50'}>下一章</span>}
          </nav>
        </article>
        <ReaderCausality chapter={chapter} novel={writing.novel} />
      </div>
      <ReaderPanels panel={panel} onClose={() => setPanel(null)} chapters={ordered} chapterId={chapter?.id ?? ''} worldId={world.id}
        fontSize={fontSize} lineHeight={lineHeight} surface={surface} onFontSize={setFontSize} onLineHeight={setLineHeight} onSurface={setSurface} />
    </main>
  )
}
