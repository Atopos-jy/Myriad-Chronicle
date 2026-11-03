/** 诸天万界：按设计图展示世界意象，只预览用户指定的现有世界。 */

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { ErrorBar } from '@/components/ui/Feedback'
import { PageContainer } from '@/components/ui/PageContainer'
import { EXPLORE_SORT_OPTIONS } from '@/constants/navigation'
import { EXPLORE_PREVIEW_WORLD_NAME } from '@/constants/world'
import { worldsApi } from '@/services/worlds'
import type { WorldListItem } from '@/types/domain'

import { DiscoveryHero } from './components/DiscoveryHero'
import { ExploreFilters } from './components/ExploreFilters'
import { WorldGridSection } from './components/WorldGridSection'

export function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const [worlds, setWorlds] = useState<WorldListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const genre = params.get('genre') ?? ''
  const keyword = params.get('q') ?? ''
  const requestedSort = params.get('sort') ?? 'new'
  const sort = EXPLORE_SORT_OPTIONS.some((option) => option.value === requestedSort) ? requestedSort : 'new'

  useEffect(() => {
    let active = true
    worldsApi.list()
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
    // 仅使用接口实际返回的「神仙不渡」；不存在就留空，不补示例或扩大访问权限。
    const world = worlds.find((item) => item.name === EXPLORE_PREVIEW_WORLD_NAME)
    if (!world || (genre && world.genre !== genre)) return []
    const query = keyword.trim().toLowerCase()
    if (query && !`${world.name} ${world.description}`.toLowerCase().includes(query)) return []
    return [world]
  }, [worlds, genre, keyword])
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
