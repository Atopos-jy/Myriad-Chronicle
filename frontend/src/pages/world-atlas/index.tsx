/**
 * 山河志：世界内结构化的地点。
 *
 * 地点是实体（places 表），层级由 `parent_id` 表达，因此：
 * - 地盘归属不靠地点名称字符串推断，也不设「地点/势力」类型判别字段；
 * - 在场角色按 `runtime_state.location` 与地点名对应，是派生视图，不是外键；
 * - 势力格局属组织语义，角色身份尚无阵营字段，暂不展示，避免凭职业编造。
 *
 * 世界设定里的地理标签是自由文本，这里只把「尚未立为地点」的名字列出来当作待办。
 */

import { useMemo, useState } from 'react'
import { MapPin, Plus, Search } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { PageContainer } from '@/components/ui/PageContainer'
import { TextInput } from '@/components/ui/Field'
import {
  CREATOR_EYEBROW,
  CREATOR_OUTLINE_BUTTON,
  CREATOR_SEARCH,
  CREATOR_SEARCH_INPUT,
  WORKSPACE_EVENT_FILTERS,
  WORKSPACE_PAGE_HEADING,
  WORKSPACE_SOURCE_NOTE,
} from '@/constants/creator-theme'
import { useConfirm } from '@/hooks/useConfirm'
import { useWorldWorkspace } from '@/layouts/world-workspace-context'
import { placesApi } from '@/services/places'
import type { Place } from '@/types/domain'

import { PlaceEmpty, PlaceFlatList, PlaceTree } from './components/PlaceTree'
import { PlaceFormDialog } from './components/PlaceFormDialog'
import { buildPlaceTree } from './components/place-tree'

const UNLINKED_NOTE = 'm-0 flex flex-wrap items-center gap-2 text-[11px] text-[#8e9a95]'

export function WorldAtlasPage() {
  const { world, places, characters, loading, reload } = useWorldWorkspace()
  const [query, setQuery] = useState('')
  const [form, setForm] = useState<{ place: Place | null; parentId: string | null } | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { confirm, confirmationDialog } = useConfirm()

  const tree = useMemo(() => buildPlaceTree(places, characters), [places, characters])
  const keyword = query.trim().toLocaleLowerCase()

  const filtered = useMemo(() => {
    if (!keyword) return tree
    const keep = (node: (typeof tree)[number]): (typeof tree)[number] | null => {
      const children = node.children.map(keep).filter((child) => child !== null)
      const hit =
        `${node.place.name} ${node.place.description} ${node.residents.map((c) => c.name).join(' ')}`
          .toLocaleLowerCase()
          .includes(keyword)
      if (!hit && children.length === 0) return null
      return { ...node, children }
    }
    return tree.map(keep).filter((node) => node !== null)
  }, [tree, keyword])

  // 设定里写了、但还没有建为地点的地理名，列出来当待办
  const unlinked = (world.setting.geography ?? []).filter(
    (name) => name.trim() && !places.some((place) => place.name === name.trim()),
  )

  const refresh = async () => {
    try {
      await reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '刷新地点失败，请重试')
    }
  }

  const remove = async (place: Place) => {
    const impact = places.some((item) => item.parent_id === place.id)
      ? '其下级地点会脱离层级保留，不会被一起删除。'
      : ''
    if (deletingId || !(await confirm(`确定删除地点「${place.name}」吗？${impact}此操作不可撤销。`)))
      return
    setDeletingId(place.id)
    setError(null)
    try {
      await placesApi.remove(place.id)
      await refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '删除地点失败，请重试')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <PageContainer className="py-9 max-[760px]:py-[27px]">
      <header className={WORKSPACE_PAGE_HEADING}>
        <p className={CREATOR_EYEBROW}>THE LANDSCAPE OF THIS WORLD</p>
        <h2>山河志</h2>
        <p>山川为骨，去处为脉。此地记载世界真实存在的方位。</p>
      </header>

      <p className={WORKSPACE_SOURCE_NOTE}>
        地点是世界内的结构化实体，层级由上级地点表达。「在此」的角色按角色当前位置名称匹配派生，
        一人只归到最具体的一处，不是关联数据。势力格局需先有角色阵营字段，暂未建模。
      </p>

      <div className={WORKSPACE_EVENT_FILTERS}>
        <div className={CREATOR_SEARCH}>
          <Search size={16} aria-hidden />
          <TextInput
            unstyled
            aria-label="搜索地点"
            value={query}
            placeholder="搜索地点、地形或在此的角色…"
            onChange={(e) => setQuery(e.target.value)}
            className={CREATOR_SEARCH_INPUT}
          />
        </div>
        <span>{keyword ? `命中 ${filtered.length} 处` : `共 ${places.length} 处地点`}</span>
        <Button
          variant="plain"
          className={CREATOR_OUTLINE_BUTTON}
          onClick={() => setForm({ place: null, parentId: null })}
        >
          <Plus size={14} aria-hidden /> 新增地点
        </Button>
      </div>

      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 border border-[#aa6a575b] p-4 text-[13px] text-[#e2b8a4]">
          <span role="alert">{error}</span>
          <Button variant="plain" className="underline!" onClick={() => void refresh()}>
            重试
          </Button>
        </div>
      )}

      {!loading && places.length === 0 && (
        <PlaceEmpty onCreate={() => setForm({ place: null, parentId: null })} />
      )}

      {places.length > 0 && filtered.length === 0 && (
        <p className="py-12 text-center text-[13px] text-[#a1aca6]">没有符合条件的地点</p>
      )}

      {filtered.length > 0 && (
        <div className="rounded-[3px] border border-[#c9a66e2e] bg-[#ffffff02] px-5 py-5">
          {keyword ? (
            <PlaceFlatList
              nodes={filtered}
              deletingId={deletingId}
              onEdit={(place) => setForm({ place, parentId: null })}
              onDelete={(place) => void remove(place)}
            />
          ) : (
            <PlaceTree
              nodes={filtered}
              deletingId={deletingId}
              onEdit={(place) => setForm({ place, parentId: null })}
              onAddChild={(parent) => setForm({ place: null, parentId: parent.id })}
              onDelete={(place) => void remove(place)}
            />
          )}
        </div>
      )}

      {unlinked.length > 0 && (
        <p className={`${UNLINKED_NOTE} mt-5`}>
          <MapPin size={13} aria-hidden /> 世界设定中提及但尚未立为地点：
          {unlinked.map((name) => (
            <span key={name} className="rounded-[2px] border border-[#c9a66e2e] px-2 py-0.5">
              {name}
            </span>
          ))}
        </p>
      )}

      {form && (
        <PlaceFormDialog
          key={form.place?.id ?? `new-${form.parentId ?? 'root'}`}
          open
          worldId={world.id}
          places={places}
          place={form.place}
          defaultParentId={form.parentId}
          onClose={() => setForm(null)}
          onSaved={() => {
            setError(null)
            void refresh()
          }}
        />
      )}
      {confirmationDialog}
    </PageContainer>
  )
}

export default WorldAtlasPage
