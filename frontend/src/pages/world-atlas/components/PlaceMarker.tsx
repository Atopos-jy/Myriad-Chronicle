import type { Place } from '@/types/domain'
import { ATLAS_CANVAS, PLACE_KINDS } from '../atlas'

interface Props {
  place: Place
  residentsCount: number
  selected: boolean
  dimmed: boolean
  placing: boolean
  onSelect: (place: Place) => void
}

export function PlaceMarker({ place, residentsCount, selected, dimmed, placing, onSelect }: Props) {
  const meta = PLACE_KINDS[place.kind] ?? PLACE_KINDS.site
  const Icon = meta.icon
  const x = (place.position_x ?? 0) * ATLAS_CANVAS.width
  const y = (place.position_y ?? 0) * ATLAS_CANVAS.height
  const radius = place.kind === 'region' ? 25 : 18
  const labelAbove = (place.position_y ?? 0) > 0.9
  const anchor = (place.position_x ?? 0) < 0.12 ? 'start' : (place.position_x ?? 0) > 0.88 ? 'end' : 'middle'

  return (
    <g transform={`translate(${x},${y})`} opacity={dimmed ? 0.2 : 1}
      className="group cursor-pointer outline-none" role="button" tabIndex={placing ? -1 : 0}
      aria-label={`${place.name}，${meta.label}${residentsCount ? `，在此 ${residentsCount} 人` : ''}`}
      aria-pressed={selected}
      onClick={(event) => { if (!placing) { event.stopPropagation(); onSelect(place) } }}
      onKeyDown={(event) => {
        if (!placing && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault(); event.stopPropagation(); onSelect(place)
        }
      }}>
      <title>{place.name} · {meta.label}</title>
      <circle r={radius + 8} fill="none" stroke={meta.tone} strokeWidth="1.5"
        className={`${selected ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100 group-focus-visible:opacity-100`} />
      <circle r={radius} fill="#0b1a20ed" stroke={meta.tone} strokeWidth={selected ? 2.5 : 1.4} />
      <Icon x={-radius / 2} y={-radius / 2} size={radius} color={meta.tone} strokeWidth={1.4} aria-hidden />
      <text y={labelAbove ? -radius - 14 : radius + 25} textAnchor={anchor} fontSize="21" fill={selected ? '#ffe4af' : '#ede0bf'} stroke="#09191e" strokeWidth="4" paintOrder="stroke" className="font-serif tracking-[2px]">{place.name}</text>
      {residentsCount > 0 && <>
        <circle cx={radius} cy={-radius} r={11} fill="#8b3d30" stroke="#e2bd84" strokeWidth="1" />
        <text x={radius} y={-radius + 4} textAnchor="middle" fontSize="13" fill="#f8e4bf">{residentsCount}</text>
      </>}
    </g>
  )
}
