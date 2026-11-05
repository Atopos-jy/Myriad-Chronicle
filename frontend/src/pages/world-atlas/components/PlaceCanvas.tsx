/** 底图与地点数据分层，筛选只减淡标记，不改变任何地点的坐标。 */
import type { MouseEvent } from 'react'
import { Compass, MapPin, Navigation } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { Character, Place } from '@/types/domain'
import { ATLAS_CANVAS, PLACE_KINDS } from '../atlas'
import { PlaceMarker } from './PlaceMarker'

interface Props {
  places: Place[]
  residents: Map<string, Character[]>
  selectedId: string | null
  placing: Place | null
  dimmedIds?: Set<string>
  scenery?: string
  worldName: string
  loading: boolean
  onSelect: (place: Place) => void
  onPlace: (position: { x: number; y: number }) => void
  onCancelPlace: () => void
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const round4 = (value: number) => Math.round(value * 10000) / 10000

export function PlaceCanvas({ places, residents, selectedId, placing, dimmedIds, scenery, worldName, loading, onSelect, onPlace, onCancelPlace }: Props) {
  const pick = (event: MouseEvent<SVGSVGElement>) => {
    if (!placing) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    onPlace({
      x: round4(clamp01((event.clientX - rect.left) / rect.width)),
      y: round4(clamp01((event.clientY - rect.top) / rect.height)),
    })
  }

  return (
    <section aria-label="山河地图" className={`overflow-hidden rounded border bg-[#09191f] ${placing ? 'border-[#c9a66eaa]' : 'border-[#c9a66e45]'}`}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c9a66e29] bg-[#0a1a20] px-5 py-3">
        <div className="flex min-w-0 items-center gap-2 text-xs text-[#d6bd8c]"><Compass size={15} aria-hidden /><span className="truncate tracking-[2px]">{worldName} · 山河全览</span></div>
        <span className="text-[10px] tracking-[1px] text-[#81978e]">{places.length} 处已落点</span>
      </header>
      {placing && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c9a66e38] bg-[#c9a66e12] px-5 py-2 text-xs text-[#ead2a3]">
          <span className="inline-flex items-center gap-2"><MapPin size={13} aria-hidden />点击地图，为「{placing.name}」落定方位</span>
          <Button variant="plain" className="min-h-8! px-2 text-xs text-[#e4c591] underline underline-offset-4" onClick={onCancelPlace}>取消落点</Button>
        </div>
      )}
      <div className="overflow-x-auto">
        <div className="relative isolate min-w-[720px] px-7 py-8">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[#0a1b22]" aria-hidden>
            {scenery && <img src={scenery} alt="" className="size-full object-cover opacity-90" />}
            <div className="absolute inset-0 bg-linear-to-b from-[#07151d1a] via-transparent to-[#07151d80]" />
          </div>
          <svg viewBox={`0 0 ${ATLAS_CANVAS.width} ${ATLAS_CANVAS.height}`} preserveAspectRatio="none"
            className={`relative block w-full overflow-visible ${placing ? 'cursor-crosshair' : 'cursor-default'}`}
            role="group" aria-label="世界地图，点击地点查看地志" aria-busy={loading} onClick={pick}>
            {places.map((place) => <PlaceMarker key={place.id} place={place} residentsCount={(residents.get(place.id) ?? []).length}
              selected={place.id === selectedId} placing={placing !== null} dimmed={dimmedIds?.has(place.id) ?? false} onSelect={onSelect} />)}
          </svg>
          {!placing && places.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-10">
              <div role="status" className="max-w-[320px] rounded border border-[#c9a66e45] bg-[#07181ee6] px-7 py-5 text-center shadow-xl">
                <MapPin size={20} className="mx-auto mb-3 text-[#cdb17c]" aria-hidden />
                <p className="m-0 text-lg tracking-[3px] text-[#ecd7ae]">{loading ? '山河图卷，正在展开' : '此界山河，尚待落笔'}</p>
                <p className="mt-3 mb-0 text-xs leading-6 text-[#9eafa3]">{loading ? '正在读取此界已保存的地点。' : '建立地点后，在下方待落点名录中选择一处，再点击地图。'}</p>
              </div>
            </div>
          )}
        </div>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#c9a66e29] px-5 py-3">
        <div className="flex flex-wrap gap-x-4 gap-y-2" aria-label="地图图例">
          {Object.entries(PLACE_KINDS).map(([kind, meta]) => <span key={kind} className="inline-flex items-center gap-1.5 text-[10px] text-[#aca58f]"><meta.icon size={12} color={meta.tone} aria-hidden />{meta.label}</span>)}
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] text-[#8e9c8f]"><Navigation size={12} aria-hidden />北</span>
      </footer>
      <p className="m-0 border-t border-[#c9a66e14] px-5 py-2.5 text-[10px] leading-5 text-[#7e948b]">底图为山河意象，实际地名以标记为准。点击标记查阅地志；窄屏可横向滚动查看全图。</p>
    </section>
  )
}
