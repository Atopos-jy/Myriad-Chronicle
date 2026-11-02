import { useCallback, useEffect, useState } from 'react'
import { charactersApi } from '@/services/characters'
import { placesApi } from '@/services/places'
import { relationshipsApi } from '@/services/relationships'
import { storyApi } from '@/services/story'
import { worldsApi } from '@/services/worlds'
import type { Chapter, Character, Place, Relationship, StoryEvent, World } from '@/types/domain'

interface ObservedWorld {
  world: World
  characters: Character[]
  relationships: Relationship[]
  chapters: Chapter[]
  events: StoryEvent[]
  places: Place[]
}

async function fetchObservedWorld(worldId: string): Promise<ObservedWorld> {
  const [world, characters, relationships, chapters, events, places] = await Promise.all([
    worldsApi.get(worldId), charactersApi.listByWorld(worldId), relationshipsApi.listByWorld(worldId), storyApi.listChapters(worldId), storyApi.listEvents(worldId), placesApi.listByWorld(worldId),
  ])
  return { world, characters, relationships, chapters, events, places }
}

export function useObservedWorld(worldId: string | undefined) {
  const [data, setData] = useState<ObservedWorld | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const reload = useCallback(async () => {
    if (!worldId) return
    setLoading(true)
    setError(null)
    try {
      setData(await fetchObservedWorld(worldId))
    } catch (e) { setError(e instanceof Error ? e.message : '世界暂时无法观照') }
    finally { setLoading(false) }
  }, [worldId])
  useEffect(() => {
    if (!worldId) return
    let active = true
    fetchObservedWorld(worldId).then((result) => { if (active) setData(result) })
      .catch((e: unknown) => { if (active) setError(e instanceof Error ? e.message : '世界暂时无法观照') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [worldId])
  return { data, error, loading, reload }
}
