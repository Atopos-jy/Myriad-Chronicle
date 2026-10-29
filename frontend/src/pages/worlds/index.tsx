/**
 * 世界广场：发现型首页（框架版）。
 *
 * 布局参考稿为「顶栏 + 左分类 + 横幅 + 卡片流」。
 * 分类与搜索都由 URL 参数驱动（见 AppShell），本页只负责按参数筛选与排序。
 * 视觉分区见 ./components：横幅、卡片流、编辑推荐各自独立，页面只持有状态。
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { ErrorBar } from '@/components/ui/Feedback'
import { WorldCreateDialog } from '@/components/world/WorldCreateDialog'
import { genreLabel } from '@/constants/world'
import { useConfirm } from '@/hooks/useConfirm'
import { worldsApi } from '@/services/worlds'
import type { WorldListItem } from '@/types/domain'

import { CollectionRail } from './components/CollectionRail'
import { DiscoveryHero } from './components/DiscoveryHero'
import { WorldGridSection } from './components/WorldGridSection'

export function WorldsPage() {
  const { confirm, confirmationDialog } = useConfirm()
  const [params, setParams] = useSearchParams()
  const [worlds, setWorlds] = useState<WorldListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const genre = params.get('genre')
  const sort = params.get('sort')
  const keyword = (params.get('q') ?? '').trim()

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setWorlds(await worldsApi.list())
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载世界列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const handleDelete = async (world: WorldListItem) => {
    if (!(await confirm(`确定删除世界「${world.name}」？其下角色与关系会一并删除。`))) return
    try {
      await worldsApi.remove(world.id)
      setWorlds((prev) => prev.filter((w) => w.id !== world.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败')
    }
  }

  /** 筛选与排序都在前端完成；世界列表已按 owner 过滤，量级不大 */
  const visible = useMemo(() => {
    let list = worlds
    if (genre) list = list.filter((w) => w.genre === genre)
    if (keyword) {
      const k = keyword.toLowerCase()
      list = list.filter(
        (w) => w.name.toLowerCase().includes(k) || w.description.toLowerCase().includes(k),
      )
    }
    if (sort === 'hot') {
      // 后端暂无阅读量，用角色数作为活跃度近似
      list = [...list].sort((a, b) => b.character_count - a.character_count)
    } else if (sort === 'new') {
      list = [...list].sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      )
    }
    return list
  }, [worlds, genre, keyword, sort])

  const filtering = Boolean(genre || keyword || sort)
  const sectionTitle = genre ? genreLabel(genre) : sort === 'new' ? '最新上架' : '热门世界'

  const clearFilters = () => setParams(new URLSearchParams(), { replace: true })

  return (
    <div className="px-5 py-6 lg:px-8 lg:py-8">
      <DiscoveryHero onCreate={() => setCreateOpen(true)} />

      {error && (
        <div className="mt-6">
          <ErrorBar message={error} onRetry={() => void load()} />
        </div>
      )}

      <WorldGridSection
        title={sectionTitle}
        worlds={visible}
        loading={loading}
        filtering={filtering}
        onCreate={() => setCreateOpen(true)}
        onClearFilters={clearFilters}
        onDelete={(world) => void handleDelete(world)}
      />

      <CollectionRail />

      {confirmationDialog}
      <WorldCreateDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(world) => setWorlds((prev) => [{ ...world, character_count: 0 }, ...prev])}
      />
    </div>
  )
}
