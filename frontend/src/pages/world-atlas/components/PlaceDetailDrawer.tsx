/**
 * 地点档案抽屉：只在地图上选中某处时出现。
 *
 * 展示的都是已有数据：形态、上级、下级、在此角色。
 * 不列「历史事件」——事件表还没有地点字段，按名称去猜事件会把无关记录挂上来。
 */

import { MapPin, Pencil, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { PLACE_KINDS } from '@/constants/atlas'
import type { Character, Place } from '@/types/domain'

interface Props {
  place: Place | null
  /** 全部地点，用于解析上级与下级 */
  places: Place[]
  /** 在此角色，按当前位置名称派生 */
  residents: Character[]
  deleting: boolean
  onClose: () => void
  onEdit: (place: Place) => void
  onReplace: (place: Place) => void
  onDelete: (place: Place) => void
}

const percent = (value: number | null) => (value === null ? null : `${Math.round(value * 100)}%`)

export function PlaceDetailDrawer({
  place,
  places,
  residents,
  deleting,
  onClose,
  onEdit,
  onReplace,
  onDelete,
}: Props) {
  if (!place) return null

  const meta = PLACE_KINDS[place.kind] ?? PLACE_KINDS.site
  const Icon = meta.icon
  const parent = places.find((item) => item.id === place.parent_id)
  const children = places.filter((item) => item.parent_id === place.id)
  const x = percent(place.position_x)
  const y = percent(place.position_y)

  return (
    <Drawer
      open
      title={place.name}
      onClose={onClose}
      closeLabel="关闭地点档案"
      widthClass="w-[min(92vw,420px)]"
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <span className="mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[#c9a66e3d]">
            <Icon size={18} color={meta.tone} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="m-0 text-[11px] tracking-[2px] text-[#b4a382]">{meta.label}</p>
            <p className="m-0 mt-1 text-[11px] text-[#8e9a95]">
              {parent ? `隶属 ${parent.name}` : '直属世界'}
              {x && y ? ` · 地图 ${x} / ${y}` : ' · 尚未落点'}
            </p>
          </div>
        </div>

        {place.description ? (
          <p className="m-0 whitespace-pre-line text-[13px] leading-relaxed text-[#c9c2b2]">
            {place.description}
          </p>
        ) : (
          <p className="m-0 text-[12px] text-[#7f8b86]">还没有写下地志。</p>
        )}

        <Section title={`在此 · ${residents.length}`}>
          {residents.length === 0 ? (
            <p className="m-0 text-[12px] text-[#7f8b86]">按角色当前位置名称匹配，暂无角色在此。</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {residents.map((character) => (
                <span
                  key={character.id}
                  className="rounded-[2px] border border-[#c9a66e2e] px-2 py-1 text-[12px] text-[#dcd2bd]"
                >
                  {character.name}
                </span>
              ))}
            </div>
          )}
        </Section>

        {children.length > 0 && (
          <Section title={`下辖 · ${children.length}`}>
            <div className="flex flex-wrap gap-2">
              {children.map((child) => (
                <span
                  key={child.id}
                  className="rounded-[2px] border border-[#c9a66e2e] px-2 py-1 text-[12px] text-[#cfc3a8]"
                >
                  {child.name}
                </span>
              ))}
            </div>
          </Section>
        )}

        <div className="flex flex-wrap gap-2 border-t border-[#c9a66e24] pt-4">
          <Button variant="ghost" onClick={() => onEdit(place)}>
            <Pencil size={13} aria-hidden /> 编辑档案
          </Button>
          <Button variant="ghost" onClick={() => onReplace(place)}>
            <MapPin size={13} aria-hidden /> {x && y ? '重新落点' : '放到地图上'}
          </Button>
          <Button variant="ghost" loading={deleting} onClick={() => onDelete(place)}>
            <Trash2 size={13} aria-hidden /> 删除
          </Button>
        </div>
      </div>
    </Drawer>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h4 className="m-0 text-[11px] tracking-[2px] text-[#8e9a95]">{title}</h4>
      {children}
    </section>
  )
}
