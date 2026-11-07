/** 诸天万界：按设计图展示世界意象，展示创作者已公开的世界简介。 */

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { ErrorBar } from '@/components/ui/Feedback'
import { PageContainer } from '@/components/ui/PageContainer'
import { EXPLORE_SORT_OPTIONS } from '@/constants/navigation'
import { worldsApi } from '@/services/worlds'
import type { PublicWorldItem } from '@/types/domain'


import { DiscoveryHero } from './components/DiscoveryHero'
import { ExploreFilters } from './components/ExploreFilters'
import { WorldGridSection } from './components/WorldGridSection'

export function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const [worlds, setWorlds] = useState<PublicWorldItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const genre = params.get('genre') ?? ''
  const keyword = params.get('q') ?? ''
  const requestedSort = params.get('sort') ?? 'new'
  const sort = EXPLORE_SORT_OPTIONS.some((option) => option.value === requestedSort) ? requestedSort : 'new'

  useEffect(() => {
    let active = true
    worldsApi.discover()
      .then((list) => { if (active) setWorlds(list) })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : '加载世界列表失败')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [attempt])

  const retry = () => {
    setError(null)
    setLoading(true)
    setAttempt((value) => value + 1)
  }
  const setParam = (key: 'genre' | 'sort' | 'q', value: string) => {
    const draft = new URLSearchParams(params)
    if (value || key === 'sort') draft.set(key, value)
    else draft.delete(key)
    setParams(draft, { replace: true })
  }
  const clearFilters = () => setParams(new URLSearchParams(), { replace: true })

  const visible = useMemo(() => {
    const query = keyword.trim().toLowerCase()
    const matched = worlds.filter((world) =>
      (!genre || world.genre === genre) &&
      (!query || `${world.name} ${world.description}`.toLowerCase().includes(query)),
    )
    return sort === 'new'
      ? matched.sort((left, right) => Date.parse(right.updated_at) - Date.parse(left.updated_at))
      : matched.sort((left, right) => Date.parse(right.created_at) - Date.parse(left.created_at))
  }, [worlds, genre, keyword, sort])
  const filtering = Boolean(genre || keyword.trim() || sort !== 'new')

  return (
    <div className="mx-auto max-w-[1680px] pb-3">
      <DiscoveryHero />
      <PageContainer width="wide">
        <ExploreFilters keyword={keyword} genre={genre} sort={sort} filtering={filtering}
          onChange={setParam} onClear={clearFilters} />
        {error ? (
          <section id="world-grid" className="py-8" aria-label="世界加载失败">
            <ErrorBar message={error} onRetry={retry} />
          </section>
        ) : <WorldGridSection worlds={visible} loading={loading} filtering={filtering} />}
      </PageContainer>
    </div>
  )
}

export default ExplorePage
