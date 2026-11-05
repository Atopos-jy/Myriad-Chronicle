import { useMemo } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { CREATOR_OUTLINE_BUTTON, CREATOR_SHELL } from '@/constants/creator-theme'
import { useObservedWorld } from '@/hooks/useObservedWorld'
import type { WorldWorkspaceContext } from '@/layouts/world-workspace-context'
import { eventRecords } from '@/utils/worldPresentation'
import { TimelineRiver } from './components/TimelineRiver'

export function WorldTimelinePage() {
  const { worldId } = useParams<{ worldId: string }>()
  return <TimelinePageContent key={worldId} worldId={worldId} />
}

function TimelinePageContent({ worldId }: { worldId: string | undefined }) {
  const { data, loading, error, reload } = useObservedWorld(worldId)

  return (
    <main className={`${CREATOR_SHELL} relative isolate min-h-dvh overflow-hidden`} aria-label="命运长河">
      <img src="/images/explore/hero-landscape.webp" alt="" draggable={false} className="pointer-events-none absolute inset-0 -z-20 size-full object-cover opacity-60" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-[#08171d80] via-[#08171d30] to-[#08171de6]" />
      <Link to={worldId ? `/worlds/${worldId}` : '/worlds'}
        aria-label={worldId ? '返回观天台' : '返回我的世界'}
        title={worldId ? '返回观天台' : '返回我的世界'}
        className="absolute top-5 left-5 z-10 grid size-11 place-items-center rounded border border-[#c9a66e55] bg-[#0b1c20cc] text-[#dfc597] hover:border-[#dfbc81] hover:bg-[#102125]">
        <ArrowLeft size={19} aria-hidden />
      </Link>
      {data ? <TimelineContent {...data} /> : (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-5 text-center text-sm text-[#b8b49f]">
          {loading ? <p role="status">正在展开此间岁月…</p> : <>
            <p role="alert">{error || '未找到这方天地。'}</p>
            <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} onClick={() => void reload()}>重新读取</Button>
          </>}
        </div>
      )}
    </main>
  )
}

type TimelineContentProps = Pick<WorldWorkspaceContext, 'world' | 'chapters' | 'characters' | 'events'>

function TimelineContent({ world, chapters, characters, events }: TimelineContentProps) {
  const records = useMemo(() => {
    // 当前只有保存时间；按记录先后排列，不据此推算世界历法或因果。
    const timestamp = (value: string) => {
      const parsed = Date.parse(value)
      return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed
    }
    return eventRecords(events.filter((event) => event.type !== 'rejected'), chapters, characters)
      .sort((left, right) => timestamp(left.recordedAt) - timestamp(right.recordedAt))
  }, [events, chapters, characters])

  return <TimelineRiver records={records} createdAt={world.created_at} />
}
