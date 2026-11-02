/**
 * 山河志：世界内结构化的地点，以画布呈现。
 *
 * 三层分工，互不重绘：
 * - 底图只取题材场景意象，不含真实地理，加地点不会重画；
 * - SVG 数据层按归一化坐标画点，增删只改这一层；
 * - 选中某点才展开右侧档案抽屉，没选中时不占版面。
 *
 * 「在此」的角色按 `runtime_state.location` 与地名对映派生，不是外键；
 * 势力属组织语义，角色尚无阵营字段，因此不展示，避免凭职业编造归属。
 * 世界设定里自由文本写下的地理名只作为「尚未立为地点」的待办提示。
 */

import { useMemo, useState } from 'react'
import { MapPin, Plus, Search } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { PageContainer } from '@/components/ui/PageContainer'
import { Select, TextInput } from '@/components/ui/Field'
import { PLACE_KIND_OPTIONS } from '@/constants/atlas'
import {
  CREATOR_EYEBROW,
  CREATOR_OUTLINE_BUTTON,
  CREATOR_SEARCH,
  CREATOR_SEARCH_INPUT,
  WORKSPACE_EVENT_FILTERS,
  WORKSPACE_PAGE_HEADING,
  WORKSPACE_SOURCE_NOTE,
} from '@/constants/creator-theme'
import { worldScenery } from '@/constants/world'
import { useConfirm } from '@/hooks/useConfirm'
import { useWorldWorkspace } from '@/layouts/world-workspace-context'
import { placesApi } from '@/services/places'
import type { Place, PlaceKind } from '@/types/domain'

import { PlaceCanvas } from './components/PlaceCanvas'
import { PlaceDetailDrawer } from './components/PlaceDetailDrawer'
import { PlaceFormDialog } from './components/PlaceFormDialog'
import { UnplacedPlaces } from './components/UnplacedPlaces'
import { residentsByPlace } from './components/place-utils'

const isPlaced = (place: Place) => place.position_x !== null && place.position_y !== null

export function WorldAtlasPage() {
  const { world, places, characters, loading, reload } = useWorldWorkspace()
  const [query, setQuery] = useState('')
  const [kindFilter, setKindFilter] = useState('')
  const [placing, setPlacing] = useState<Place | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [form, setForm] = useState<{ place: Place | null; parentId: string | null } | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { confirm, confirmationDialog } = useConfirm()

  const keyword = query.trim().toLocaleLowerCase()
  const residents = useMemo(() => residentsByPlace(places, characters), [places, characters])
  const placed = useMemo(() => places.filter(isPlaced), [places])
  const unplaced = useMemo(() => places.filter((place) => !isPlaced(place)), [places])

  // 筛选只减淡标记，不隐藏、不重排：地图得保持稳定的空间感
  const dimmedIds = useMemo(() => {
    const dimmed = new Set<string>()
    for (const place of places) {
      const kindHit = !kindFilter || place.kind === kindFilter
      const text = [place.name, place.description, ...(residents.get(place.id) ?? []).map((c) => c.name)]
        .join(' ')
        .toLocaleLowerCase()
      if (!kindHit || (keyword && !text.includes(keyword))) dimmed.add(place.id)
    }
    return dimmed
  }, [places, residents, kindFilter, keyword])

  const hitCount = places.length - dimmedIds.size

  // 设定里写了、但还没有立为地点的地理名，列出来当待办
  const unlinked = (world.setting.geography ?? []).filter(
    (name) => name.trim() && !places.some((place) => place.name === name.trim()),
  )
  const selected = places.find((place) => place.id === selectedId) ?? null

  const refresh = async () => {
    try {
      await reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '刷新地点失败，请重试')
    }
  }

  const drop = async (position: { x: number; y: number }) => {
    if (!placing) return
    const target = placing
    setPlacing(null)
    setError(null)
    try {
      await placesApi.update(target.id, { position_x: position.x, position_y: position.y })
      setSelectedId(target.id)
      await refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '落点失败，请重试')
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
      if (selectedId === place.id) setSelectedId(null)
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
        <p>山川为骨，去处为脉。地点先立项，再在地图上落定它的方位。</p>
      </header>

      <p className={WORKSPACE_SOURCE_NOTE}>
        底图只是题材意象，方位由地点自己的坐标决定：落点之后不会被其它地点的增删挪动。
        未落点的地点排在下方，选中再点地图即定位。层级仍由上级地点表达，「在此」的角色按
        当前位置名称匹配派生，不是关联数据。
      </p>

      <div className={WORKSPACE_EVENT_FILTERS}>
        <div className={CREATOR_SEARCH}>
          <Search size={16} aria-hidden />
          <TextInput
            unstyled
            aria-label="搜索地点"
            value={query}
            placeholder="搜索地点、地志或在此的角色…"
            className={CREATOR_SEARCH_INPUT}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="w-[132px]">
          <Select
            options={PLACE_KIND_OPTIONS}
            value={kindFilter}
            aria-label="按地理形态筛选"
            onChange={(e) => setKindFilter(e.target.value as PlaceKind | '')}
          />
        </div>
        <span className="text-[11px] text-[#8e9a95]">
          {loading
            ? '正在读取地点…'
            : keyword || kindFilter
              ? `命中 ${hitCount} 处 · 共 ${places.length} 处`
              : `共 ${places.length} 处 · ${unplaced.length} 处待落点`}
        </span>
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

      <PlaceCanvas
        places={placed}
        residents={residents}
        selectedId={selectedId}
        placing={placing}
        dimmedIds={dimmedIds}
        scenery={worldScenery(world.genre)}
        onSelect={(place) => setSelectedId(place.id)}
        onPlace={(position) => void drop(position)}
      />

      <UnplacedPlaces
        places={unplaced}
        allPlaces={places}
        onPick={(place) => {
          setSelectedId(null)
          setPlacing(place)
        }}
      />

      {placing && (
        <p className="mt-3 flex items-center gap-3 text-[11px] text-[#b4a382]">
          <MapPin size={13} aria-hidden /> 正在为「{placing.name}」选择位置，
          <Button variant="plain" className="underline!" onClick={() => setPlacing(null)}>
            取消
          </Button>
        </p>
      )}

      {places.length > 0 && placed.length === 0 && !loading && (
        <p className="mt-3 text-[11px] text-[#7f8b86]">
          地图还是空的：先在上方待放置区选一处地点，再点地图落点。
        </p>
      )}

      {unlinked.length > 0 && (
        <p className="mt-5 flex flex-wrap items-center gap-2 text-[11px] text-[#8e9a95]">
          <MapPin size={13} aria-hidden /> 世界设定中提及但尚未立为地点：
          {unlinked.map((name) => (
            <span key={name} className="rounded-[2px] border border-[#c9a66e2e] px-2 py-0.5">
              {name}
            </span>
          ))}
        </p>
      )}

      {selected && (
        <PlaceDetailDrawer
          place={selected}
          places={places}
          residents={residents.get(selected.id) ?? []}
          deleting={deletingId === selected.id}
          onClose={() => setSelectedId(null)}
          onEdit={(place) => {
            // 抽屉的浮层在 Modal 之上，先收起抽屉再开表单，避免两层弹层互相遮挡
            setSelectedId(null)
            setForm({ place, parentId: null })
          }}
          onReplace={(place) => {
            setSelectedId(null)
            setPlacing(place)
          }}
          onDelete={(place) => {
            setSelectedId(null)
            void remove(place)
          }}
        />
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
