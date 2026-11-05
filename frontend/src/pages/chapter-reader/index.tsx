import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useObservedWorld } from '@/hooks/useObservedWorld'
import { ReaderView } from './components/ReaderView'

export function ChapterReaderPage() {
  const { worldId, chapterId } = useParams<{ worldId: string; chapterId: string }>()
  return <ReaderPageContent key={worldId} worldId={worldId} chapterId={chapterId} />
}

function ReaderPageContent({ worldId, chapterId }: { worldId: string | undefined; chapterId: string | undefined }) {
  const { data, loading, error, reload } = useObservedWorld(worldId)
  const chapter = chapterId
    ? data?.chapters.find((item) => item.id === chapterId)
    : [...(data?.chapters ?? [])].sort((a, b) => a.chapter_index - b.chapter_index)[0]
  const backTo = worldId ? `/worlds/${worldId}` : '/worlds'

  if (!data || (chapterId && !chapter)) return (
    <main className="min-h-dvh bg-[#f1f2f1] text-[#303a38]">
      <header className="border-b border-[#ccd2ce] px-6 py-5">
        <Link to={backTo} className="inline-flex items-center gap-2 text-sm text-[#5a655f] hover:text-[#963e31]"><ArrowLeft size={16} aria-hidden />返回世界</Link>
      </header>
      <section className="mx-auto flex min-h-[65dvh] max-w-[800px] flex-col items-center justify-center gap-5 px-6 text-center">
        <h1 className="text-2xl font-normal tracking-[3px]">{loading ? '正在翻开此卷…' : error ? '暂时无法读取篇目' : '未找到此篇'}</h1>
        <p className="text-sm leading-7 text-[#69756e]" role={loading ? 'status' : 'alert'}>{loading ? '正在读取世界与篇目记录。' : error || '篇目不存在或已不可访问。'}</p>
        {error && <Button variant="ghost" disabled={loading} onClick={() => void reload()}>重新读取</Button>}
      </section>
    </main>
  )

  return <ReaderView key={chapter?.id ?? 'empty'} world={data.world} chapter={chapter ?? null} chapters={data.chapters} loading={loading} error={error} onRetry={() => void reload()} />
}
