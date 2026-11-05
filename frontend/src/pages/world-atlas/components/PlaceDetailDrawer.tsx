/** 地点档案只展示已有地志、地理层级与按当前位置匹配的角色。 */
import { MapPin, Pencil, Trash2, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { CREATOR_OUTLINE_BUTTON } from '@/constants/creator-theme'
import type { Character, Place } from '@/types/domain'
import { ATLAS_ART, PLACE_KINDS } from '../atlas'

interface Props {
  place: Place | null
  places: Place[]
  residents: Character[]
  deleting: boolean
  onClose: () => void
  onEdit: (place: Place) => void
  onReplace: (place: Place) => void
  onDelete: (place: Place) => void
}

const percent = (value: number | null) => value === null ? null : `${Math.round(value * 100)}%`

export function PlaceDetailDrawer({ place, places, residents, deleting, onClose, onEdit, onReplace, onDelete }: Props) {
  if (!place) return null
  const meta = PLACE_KINDS[place.kind] ?? PLACE_KINDS.site
  const Icon = meta.icon
  const parent = places.find((item) => item.id === place.parent_id)
  const children = places.filter((item) => item.parent_id === place.id)
  const x = percent(place.position_x)
  const y = percent(place.position_y)
  return (
    <Drawer open title={place.name} onClose={onClose} closeLabel="关闭地点档案" widthClass="w-[min(92vw,440px)]">
      <div className="space-y-6">
        <div className="relative isolate overflow-hidden rounded border border-[#c9a66e38] p-5">
          <img src={ATLAS_ART} alt="" className="pointer-events-none absolute inset-0 -z-20 size-full object-cover opacity-45" />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#08181eee] to-[#08181e44]" />
          <p className="mb-5 text-[10px] tracking-[3px] text-[#a6997b]">山河志 · 地理档案</p>
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full border border-[#c9a66e70] bg-[#0b1b21b3]"><Icon size={22} color={meta.tone} aria-hidden /></span>
            <div className="min-w-0"><p className="m-0 text-lg tracking-[3px] text-[#e5cf9f]">{meta.label}</p><p className="mt-1.5 mb-0 text-xs text-[#a8b09c]">{parent ? `隶属 ${parent.name}` : '直属此界'}</p></div>
          </div>
          <p className="mt-5 mb-0 border-t border-[#c9a66e29] pt-3 text-[11px] text-[#a09e87]">{x && y ? `图上方位 · 横 ${x} / 纵 ${y}` : '尚未落点 · 待于图上定其方位'}</p>
        </div>
        <Section title="地形与风物">
          <p className="m-0 whitespace-pre-line text-[13px] leading-7 text-[#c2c5b3]">{place.description || '此地风物，尚待记述。'}</p>
        </Section>
        <Section title={`在此众生 · ${residents.length}`}>
          {residents.length ? <div className="space-y-2">{residents.map((character) => (
            <Link key={character.id} to={`/worlds/${place.world_id}/characters/${character.id}`} className="flex items-center gap-3 rounded border border-[#c9a66e29] bg-[#10212680] px-3 py-2.5 transition hover:border-[#c9a66e80]">
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border border-[#c9a66e50] text-sm text-[#d8ba81]">{character.name.slice(0, 1)}</span>
              <span className="min-w-0 flex-1"><span className="block text-xs tracking-[1px] text-[#d8c6a2]">{character.name}</span><span className="mt-1 block truncate text-[10px] text-[#7f958a]">{character.identity?.occupation || '身份未记载'}</span></span>
              <Users size={13} className="text-[#a38e67]" aria-hidden />
            </Link>
          ))}</div> : <p className="m-0 text-xs text-[#82968b]">暂无角色的当前位置与此地匹配。</p>}
          <p className="mt-2 mb-0 text-[10px] leading-5 text-[#72877d]">在此众生依角色当前位置名称归入。</p>
        </Section>
        {children.length > 0 && <Section title={`下辖去处 · ${children.length}`}>
          <div className="flex flex-wrap gap-2">{children.map((child) => <span key={child.id} className="rounded-sm border border-[#c9a66e29] px-2.5 py-1 text-xs text-[#b9b69e]">{child.name}</span>)}</div>
        </Section>}
        <div className="flex flex-wrap gap-2 border-t border-[#c9a66e29] pt-5">
          <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} onClick={() => onEdit(place)}><Pencil size={13} aria-hidden />编辑地志</Button>
          <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} onClick={() => onReplace(place)}><MapPin size={13} aria-hidden />{x && y ? '重新落点' : '放到地图上'}</Button>
          <Button variant="plain" className="inline-flex min-h-10! items-center gap-2! rounded border border-[#a06c5545] px-3 text-xs text-[#bc927c] hover:bg-[#a06c5515]" loading={deleting} onClick={() => onDelete(place)}><Trash2 size={13} aria-hidden />删除</Button>
        </div>
      </div>
    </Drawer>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section><h2 className="mb-3 text-xs font-normal tracking-[2px] text-[#c9ad7b]">{title}</h2>{children}</section>
}
