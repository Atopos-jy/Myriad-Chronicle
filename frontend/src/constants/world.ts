/**
 * 世界题材的展示配置。
 *
 * 值域（wuxia / scifi / fantasy / history）须与后端 world.genre 保持一致；
 * 顺序即表单下拉与侧栏的展示顺序，调整时只需改这里。
 */

export type Genre = 'wuxia' | 'scifi' | 'fantasy' | 'history'

/** 主神视角场景是题材意象，不代表实际世界地理。 */
export const WORLD_SCENERY = { city: '/images/ink-city.webp', mountain: '/images/ink-mountains.webp' }

export function worldScenery(genre: string): string {
  return genre === 'history' ? WORLD_SCENERY.city : WORLD_SCENERY.mountain
}

/** 题材中文名：列表卡片、详情页、下拉共用 */
export const GENRE_LABEL: Record<Genre, string> = {
  wuxia: '武侠',
  scifi: '科幻',
  fantasy: '奇幻',
  history: '历史',
}

/** 表单与筛选的候选项，由 GENRE_LABEL 派生，避免两处维护 */
export const GENRE_OPTIONS = (Object.keys(GENRE_LABEL) as Genre[]).map((value) => ({
  value,
  label: GENRE_LABEL[value],
}))

/** 后端 genre 目前是 string，未来可能新增题材：查不到时原样展示，不要崩页 */
export function genreLabel(genre: string): string {
  return GENRE_LABEL[genre as Genre] ?? genre
}

/** 世界规则字段的中文名；未登记的键直接显示原始 key */
export const RULE_LABEL: Record<string, string> = {
  death_rule: '死亡规则',
  magic_rule: '力量规则',
  social_rule: '社会规则',
}
