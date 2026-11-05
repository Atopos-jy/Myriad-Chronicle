/** 没有坐标的地点保持在名录中，落点由用户选择，不自动排布。 */
import { Eye, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { Place } from '@/types/domain'
import { PLACE_KINDS } from '../atlas'

interface Props {
  places: Place[]
  allPlaces: Place[]
  placingId: string | null
  dimmedIds: Set<string>
  onPick: (place: Place) => void
  onView: (place: Place) => void
}

export function UnplacedPlaces({ places, allPlaces, placingId, dimmedIds, onPick, onView }: Props) {
  if (!places.length) return null
  return (
    <section className="mt-5 rounded border border-[#c9a66e30] bg-[#0b1b21] p-5">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 flex items-center gap-2 text-sm font-normal tracking-[2px] text-[#d0b888]"><MapPin size={14} aria-hidden />待落点名录 <span className="text-[11px] text-[#83978b]">{places.length}</span></h2>
        <p className="m-0 text-[11px] text-[#82958b]">选一处去处，再于图上落定方位</p>
      </header>
      <div className="grid grid-cols-3 gap-3 max-[1100px]:grid-cols-2 max-[640px]:grid-cols-1">
        {places.map((place) => {
          const meta = PLACE_KINDS[place.kind] ?? PLACE_KINDS.site
          const Icon = meta.icon
          const parent = allPlaces.find((item) => item.id === place.parent_id)
          const active = placingId === place.id
          return (
            <article key={place.id} className={`flex min-w-0 items-center gap-2 rounded border px-3 py-2 ${active ? 'border-[#d2ad6e] bg-[#c9a66e15]' : 'border-[#c9a66e20] bg-[#0b171c]'} ${dimmedIds.has(place.id) ? 'opacity-40' : ''}`}>
              <Button variant="plain" aria-pressed={active} className="flex min-h-11! min-w-0 flex-1 items-center justify-start gap-3! bg-transparent text-left focus-visible:outline-2 focus-visible:outline-[#d9b783]" onClick={() => onPick(place)}>
                <span className="grid size-9 shrink-0 place-items-center rounded border border-[#c9a66e29] bg-[#c9a66e08]"><Icon size={16} color={meta.tone} aria-hidden /></span>
                <span className="min-w-0"><span className="block truncate text-sm tracking-[1px] text-[#d8c7a5]">{place.name}</span><span className="mt-1 block truncate text-[10px] text-[#86998e]">{active ? '正在选择方位' : meta.label}{parent ? ` · ${parent.name}` : ''}</span></span>
              </Button>
              <Button variant="plain" aria-label={`查看${place.name}的地志`} className="grid min-h-9! min-w-9! place-items-center rounded text-[#a28f6d] hover:bg-[#c9a66e15] hover:text-[#e0c590]" onClick={() => onView(place)}><Eye size={14} /></Button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
