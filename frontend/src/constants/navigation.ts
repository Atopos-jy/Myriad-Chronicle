/**
 * 全局导航与发现页筛选配置。
 *
 * 只放「结构」不写样式：图标用 lucide-react 的组件引用，
 * 样式由 AppShell 决定，这样换视觉不用动这里。
 */

import { BookOpen, Clock, Compass, Flame, History, Layers3, ScrollText, Settings2, Sparkles, Users, type LucideIcon } from 'lucide-react'

import type { Genre } from './world'

/** 顶栏主导航；soon 的入口渲染为不可点占位，避免点进去是空白页 */
export type NavItem =
  | { label: string; to: string; soon?: false }
  | { label: string; soon: true }

export const MAIN_NAV: NavItem[] = [
  { to: '/worlds', label: '我的世界' },
  { to: '/explore', label: '世界广场' },
  { to: '/worlds/new', label: '创世殿' },
]

export const CREATOR_NAV = [
  { to: '/explore', label: '诸天万界' },
  { to: '/worlds', label: '我的世界' },
  { to: '/worlds/new', label: '创世殿' },
]

export const WORLD_WORKSPACE_NAV: Array<{ label: string; segment: string; icon: LucideIcon; soon?: boolean }> = [
  { label: '观天台', segment: '', icon: Compass },
  { label: '众生谱', segment: 'characters', icon: Users },
  { label: '天机录', segment: 'events', icon: ScrollText },
  { label: '势力格局', segment: 'factions', icon: Layers3, soon: true },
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

/** 侧栏「发现」分组 */
export const DISCOVER_SORTS: DiscoverSort[] = [
  { label: '推荐', icon: Sparkles, sort: undefined },
  { label: '热门', icon: Flame, sort: 'hot' },
  { label: '最新', icon: Clock, sort: 'new' },
]

export interface DiscoverGenre {
  label: string
  genre: Genre
}

/**
 * 侧栏「题材」分组。
 * 这里用比 GENRE_LABEL 更长的标题，是为了配合侧栏的诗意调性；
 * 若两处需要统一，直接改写为 GENRE_LABEL 派生即可。
 */
export const DISCOVER_GENRES: DiscoverGenre[] = [
  { label: '武侠江湖', genre: 'wuxia' },
  { label: '科幻未来', genre: 'scifi' },
  { label: '奇幻异界', genre: 'fantasy' },
  { label: '历史余韵', genre: 'history' },
]
