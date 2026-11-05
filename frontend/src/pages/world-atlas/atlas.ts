/**
 * 山河志地图的静态配置。
 *
 * 画布用 SVG 的 viewBox 表达逻辑坐标系，地点坐标是归一化的 0..1，
 * 因此宽高比来自这里，不来自浏览器像素：屏幕变化只会缩放，不会让地点错位。
 *
 * 地点图标走 lucide-react，不手写 SVG 图形：`kind` 只选图标，不改行为。
 */

import { Castle, Flag, Landmark, Mountain, Triangle, Waves, type LucideIcon } from 'lucide-react'

import type { PlaceKind } from '@/types/domain'

/** 逻辑画布尺寸，只影响 SVG viewBox 与落点换算 */
export const ATLAS_CANVAS = { width: 1000, height: 700 } as const

/** 用户提供的地图意象；实际地点由坐标标记表达。 */
export const ATLAS_ART = '/images/atlas/landscape.webp'

export interface PlaceKindMeta {
  label: string
  icon: LucideIcon
  /** 标记点的强调色，沿用枫叶朱红与鎏金 */
  tone: string
}

/** 地理形态：只用于图标、文案与筛选，顺序即筛选器顺序。 */
export const PLACE_KINDS: Record<PlaceKind, PlaceKindMeta> = {
  region: { label: '区域', icon: Flag, tone: '#c9a66e' },
  city: { label: '城镇', icon: Castle, tone: '#e0c290' },
  town: { label: '村镇', icon: Landmark, tone: '#cbb894' },
  mountain: { label: '山川', icon: Mountain, tone: '#9fb3a6' },
  water: { label: '水域', icon: Waves, tone: '#8fa8b5' },
  site: { label: '地点', icon: Triangle, tone: '#b9b09b' },
}

export const PLACE_KIND_OPTIONS = [
  { value: '', label: '全部形态' },
  ...(Object.entries(PLACE_KINDS) as Array<[PlaceKind, PlaceKindMeta]>).map(([value, meta]) => ({
    value,
    label: meta.label,
  })),
]

/** 表单里的形态选项：不含「全部」，必须有具体值 */
export const PLACE_KIND_CHOICES = (Object.entries(PLACE_KINDS) as Array<
  [PlaceKind, PlaceKindMeta]
>).map(([value, meta]) => ({ value, label: meta.label }))
