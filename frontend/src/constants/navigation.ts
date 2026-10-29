/**
 * 全局导航与发现页筛选配置。
 *
 * 只放「结构」不写样式：图标用 lucide-react 的组件引用，
 * 样式由 AppShell 决定，这样换视觉不用动这里。
 */

import { Clock, Flame, Sparkles, type LucideIcon } from 'lucide-react'

import type { Genre } from './world'

/** 顶栏主导航；soon 的入口渲染为不可点占位，避免点进去是空白页 */
export type NavItem =
  | { label: string; to: string; soon?: false }
  | { label: string; soon: true }

export const MAIN_NAV: NavItem[] = [
  { to: '/worlds', label: '世界广场' },
  { to: '/chat', label: 'Agent 对话' },
  { label: '创作工作台', soon: true },
  { label: '角色图鉴', soon: true },
  { label: '社区', soon: true },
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
