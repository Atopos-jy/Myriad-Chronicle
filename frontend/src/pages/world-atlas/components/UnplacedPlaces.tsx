/**
 * 待放置地点：尚未落点的地点先在这里排队。
 *
 * 不做自动落位。自动排布会让「不碰别的点」这件事失效——一旦新增或删除，
 * 已有地点的相对位置就会漂移，主神上次看到的布局也跟着变。
 * 所以落点一律由人决定，未落点就老实待在列表里。
 */

import { MapPin } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { PLACE_KINDS } from '@/constants/atlas'
import type { Place } from '@/types/domain'

const UNPLACED_CHIP =
  'inline-flex items-center gap-2 rounded-[2px] border border-[#c9a66e2e] px-2.5 py-1.5! ' +
  'transition hover:border-[#c9a66e7a] hover:bg-[#dac0910f]'

interface Props {
  places: Place[]
  /** 全部地点，用于显示上级 */
  allPlaces: Place[]
  onPick: (place: Place) => void
}

export function UnplacedPlaces({ places, allPlaces, onPick }: Props) {
  if (places.length === 0) return null

  const nameOf = (id: string | null) => allPlaces.find((item) => item.id === id)?.name

  return (
    <section className="mt-4 rounded-[3px] border border-dashed border-[#c9a66e3d] bg-[#ffffff02] px-4 py-3">
      <h3 className="m-0 flex items-center gap-2 text-[11px] tracking-[2px] text-[#b4a382]">
        <MapPin size={13} aria-hidden />
        待放置 · {places.length}
      </h3>
      <p className="m-0 mt-1 text-[11px] text-[#7f8b86]">
        这些地点还没有坐标。选中一处，再点地图上它的位置。
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {places.map((place) => {
          const meta = PLACE_KINDS[place.kind] ?? PLACE_KINDS.site
          const Icon = meta.icon
          const parent = nameOf(place.parent_id)
          return (
            <Button
              key={place.id}
              variant="plain"
              className={UNPLACED_CHIP}
              onClick={() => onPick(place)}
            >
              <Icon size={13} color={meta.tone} aria-hidden />
              <span className="font-serif text-[13px] text-[#e2d7c1]">{place.name}</span>
              <span className="text-[10px] text-[#7f8b86]">
                {meta.label}
                {parent ? ` · ${parent}` : ''}
              </span>
            </Button>
          )
        })}
      </div>
    </section>
  )
}
