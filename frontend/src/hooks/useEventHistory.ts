import { useRef, useState } from 'react'
import { storyApi } from '@/services/story'
import type { StoryEvent } from '@/types/domain'

const PAGE_SIZE = 100

export function useEventHistory(worldId: string, recent: StoryEvent[]) {
  const [older, setOlder] = useState<StoryEvent[]>([])
  const [finished, setFinished] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pending = useRef(false)
  const seen = new Set(recent.map((event) => event.id))
  const events = [...recent, ...older.filter((event) => !seen.has(event.id))]
  const hasMore = recent.length >= PAGE_SIZE && !finished

  async function loadOlder() {
    const before = (older.at(-1) ?? recent.at(-1))?.id
    if (!before || pending.current || !hasMore) return
    pending.current = true
    setLoading(true)
    setError(null)
    try {
      const page = await storyApi.listEvents(worldId, { before, limit: PAGE_SIZE })
      setOlder((previous) => [...previous, ...page])
      setFinished(page.length < PAGE_SIZE)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '暂时无法读取更早的事件')
    } finally {
      pending.current = false
      setLoading(false)
    }
  }

  return { events, hasMore, loading, error, loadOlder }
}
