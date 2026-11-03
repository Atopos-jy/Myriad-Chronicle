/**
 * 全局导航与发现页筛选配置。
 *
 * 只放「结构」不写样式：图标用 lucide-react 的组件引用，
 * 样式由外壳与页面决定，这样换视觉不用动这里。
 */

import { BookOpen, Clock, Compass, Flame, History, Map as MapIcon, ScrollText, Settings2, Sparkles, Users, type LucideIcon } from 'lucide-react'

/**
 * 平台顶栏主导航：全站唯一一份。
 *
 * 文案与顺序以设计文档为准（诸天万界 → 我的世界 → 创世殿）。
 * 所有页面共用同一个外壳（CreatorShell），避免出现两套入口和两套叫法。
 */
export const PLATFORM_NAV = [
  { to: '/explore', label: '诸天万界' },
  { to: '/worlds', label: '我的世界' },
  { to: '/worlds/new', label: '创世殿' },
]

/**
 * 世界工作空间的任务导航，顺序与设计文档 4.4 一致。
 *
 * 三个尚未注册路由的入口用 `soon` 标记：渲染成不可点的 span，
 * 不伪装成可用模块。山河志统一地点、地理与势力（设计文档 5.6），
 * 目标路由是 `/atlas`，早期 `/factions` 规划不再保留。
 *
 * `nested` 表示该入口有自己的子路由（如人物档案 `/characters/:id`），
 * 匹配时不要求路径完全结束，子页面仍归属同一个导航项。
 */
export const WORLD_WORKSPACE_NAV: Array<{
  label: string
  segment: string
  icon: LucideIcon
  soon?: boolean
  nested?: boolean
}> = [
  { label: '观天台', segment: '', icon: Compass },
  { label: '众生谱', segment: 'characters', icon: Users, nested: true },
  { label: '山河志', segment: 'atlas', icon: MapIcon },
  { label: '天机录', segment: 'events', icon: ScrollText },
  { label: '命运长河', segment: 'timeline', icon: History, soon: true },
  { label: '万象史书', segment: 'chronicles', icon: BookOpen, soon: true },
  { label: '世界设定', segment: 'settings', icon: Settings2 },
]

export interface DiscoverSort {
  label: string
  icon: LucideIcon
  /** 写入 URL 的 ?sort= 值；undefined 表示默认排序（推荐） */
  sort?: string
}

/** 发现页排序项；题材筛选直接用 `constants/world` 的 GENRE_OPTIONS */
export const DISCOVER_SORTS: DiscoverSort[] = [
  { label: '推荐', icon: Sparkles, sort: undefined },
  // 「人丁」只按角色数排序：文档 5.1 禁止用角色数冒充阅读热度
  { label: '人丁', icon: Flame, sort: 'crowded' },
  { label: '最新', icon: Clock, sort: 'new' },
]

/** 诸天万界只按真实可用字段排序，不使用虚构公开时间或热度。 */
export const EXPLORE_SORT_OPTIONS = [
  { value: 'new', label: '最近更新' },
  { value: 'crowded', label: '众生数量' },
  { value: '', label: '默认顺序' },
]
