/**
 * 诸天万界：公共发现页（框架版）。
 *
 * 视觉与造境其余页面一致（墨色底 + 暖金描边），筛选按设计文档 5.1
 * 收在 Hero 下方的紧凑筛选条里，不再使用大面积常驻分类侧栏。
 * 分类与搜索都由 URL 参数驱动（?genre= / ?sort= / ?q=），便于分享与回退。
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { ErrorBar } from '@/components/ui/Feedback'
import { Select, TextInput } from '@/components/ui/Field'
import { PageContainer } from '@/components/ui/PageContainer'
import { CREATOR_SEARCH, CREATOR_SEARCH_INPUT, CREATOR_SELECT } from '@/constants/creator-theme'
import { DISCOVER_SORTS } from '@/constants/navigation'
import { GENRE_OPTIONS, genreLabel } from '@/constants/world'
import { useConfirm } from '@/hooks/useConfirm'
import { worldsApi } from '@/services/worlds'
import type { WorldListItem } from '@/types/domain'

import { CollectionRail } from './components/CollectionRail'
import { DiscoveryHero } from './components/DiscoveryHero'
import { WorldGridSection } from './components/WorldGridSection'

const FILTER_BAR =
  'my-6 flex items-center gap-[18px] border-b border-[#c9a66e23] pb-5 ' +
  'max-[760px]:flex-wrap max-[760px]:gap-3'

const SORT_BUTTON =
  'min-h-8! rounded-[3px] border px-[11px]! py-1.5! text-[11px] tracking-[1px] transition '

export function ExplorePage() {
  const navigate = useNavigate()
  const { confirm, confirmationDialog } = useConfirm()
  const [params, setParams] = useSearchParams()
  const [worlds, setWorlds] = useState<WorldListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const genre = params.get('genre') ?? ''
  const sort = params.get('sort') ?? ''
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

  /** 筛选只改对应参数，其余保留；空值即删除该参数 */
  const setParam = (key: 'genre' | 'sort' | 'q', value: string) => {
    const draft = new URLSearchParams(params)
    if (value) draft.set(key, value)
    else draft.delete(key)
    setParams(draft, { replace: true })
  }

  const clearFilters = () => setParams(new URLSearchParams(), { replace: true })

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

  return (
    <PageContainer width="wide" className="pt-6 pb-14">
      <p className="mb-4 text-[11px] leading-[1.9] text-[#8e9a95]">
        当前展示你可访问的世界；公开世界发现功能将在权限与发布机制确定后接入。
      </p>
      <DiscoveryHero onCreate={() => navigate('/worlds/new')} />

      <div className={FILTER_BAR}>
        <div className={`${CREATOR_SEARCH} max-[760px]:w-full`}>
          <Search size={16} aria-hidden />
          <TextInput
            unstyled
            aria-label="搜索世界"
            placeholder="搜索世界、角色或主题…"
            value={keyword}
            onChange={(e) => setParam('q', e.target.value)}
            className={CREATOR_SEARCH_INPUT}
          />
        </div>

        <div className="flex items-center gap-[9px] text-[#b7b5aa]">
          <SlidersHorizontal size={15} aria-hidden />
          <Select
        tone="dark"
            unstyled
            aria-label="世界题材"
            className={CREATOR_SELECT}
            value={genre}
            options={[{ value: '', label: '全部题材' }, ...GENRE_OPTIONS]}
            onChange={(e) => setParam('genre', e.target.value)}
          />
        </div>

        <div className="flex items-center gap-1.5" aria-label="排序">
          {DISCOVER_SORTS.map((item) => {
            const active = (item.sort ?? '') === sort
            return (
              <Button
                key={item.label}
                variant="plain"
                aria-pressed={active}
                onClick={() => setParam('sort', item.sort ?? '')}
                className={
                  SORT_BUTTON +
                  (active
                    ? 'border-[#b5945859] bg-[#b5945823] text-[#e4c697]'
                    : 'border-[#60727356] text-[#a7b0a9] hover:border-[#b59458] hover:text-[#ead2a5]')
                }
              >
                {item.label}
              </Button>
            )
          })}
        </div>

        <div className="ml-auto flex items-center gap-4 max-[760px]:ml-0">
          <span className="text-[11px] text-[#89928f] max-[760px]:text-[10px]">
            {filtering ? `筛选出 ${visible.length} 个世界` : `共 ${visible.length} 个世界`}
          </span>
          {filtering && (
            <Button
              variant="plain"
              onClick={clearFilters}
              className="min-h-8! p-1! text-[11px] text-[#a9b0aa] hover:text-[#e3a592]"
            >
              清除筛选
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBar message={error} onRetry={() => void load()} />
        </div>
      )}

      <WorldGridSection
        title={sectionTitle}
        worlds={visible}
        loading={loading}
        filtering={filtering}
        onCreate={() => navigate('/worlds/new')}
        onClearFilters={clearFilters}
        onDelete={(world) => void handleDelete(world)}
      />

      <CollectionRail />

      {confirmationDialog}
    </PageContainer>
  )
}

export default ExplorePage
