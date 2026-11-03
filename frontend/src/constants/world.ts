/**
 * 世界题材的展示配置。
 *
 * 值域（wuxia / scifi / fantasy / history）须与后端 world.genre 保持一致；
 * 顺序即表单下拉与侧栏的展示顺序，调整时只需改这里。
 */

export type Genre = 'wuxia' | 'scifi' | 'fantasy' | 'history'

/** 主神视角场景是题材意象，不代表实际世界地理。 */
export const WORLD_SCENERY = { city: '/images/ink-city.webp', mountain: '/images/ink-mountains.webp' }

/** 用户设计图裁切素材，仅用于诸天万界页面。 */
export const EXPLORE_ART = {
  hero: '/images/explore/hero-landscape.webp',
  world: '/images/explore/world-landscape.webp',
  ornament: '/images/explore/mountain-ornament.png',
}

/** 当前预览使用用户指定的已有世界，不创建示例记录。 */
export const EXPLORE_PREVIEW_WORLD_NAME = '神仙不渡'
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

/**
 * 卡片封面底色。
 * 目前用渐变占位（尚无封面图资源），接入真实图片后把这里换成 url() 即可，
 * 页面侧无需改动。
 */
export const GENRE_COVER: Record<Genre, string> = {
  wuxia: 'linear-gradient(155deg,#efe4cd 0%,#d7c3a0 42%,#a08a66 100%)',
  scifi: 'linear-gradient(155deg,#e6ecef 0%,#c2d0d9 42%,#8496a4 100%)',
  fantasy: 'linear-gradient(155deg,#e8e0ef 0%,#cbbad8 42%,#94829f 100%)',
  history: 'linear-gradient(155deg,#ece0c9 0%,#d0ba95 42%,#9c8259 100%)',
}

/** 未知题材的兜底封面 */
export const FALLBACK_COVER = 'linear-gradient(155deg,#efe9dc 0%,#d8cebb 42%,#a89c86 100%)'

/** 后端 genre 目前是 string，未来可能新增题材：查不到时原样展示，不要崩页 */
export function genreLabel(genre: string): string {
  return GENRE_LABEL[genre as Genre] ?? genre
}

export function genreCover(genre: string): string {
  return GENRE_COVER[genre as Genre] ?? FALLBACK_COVER
}

/** 世界规则字段的中文名；未登记的键直接显示原始 key */
export const RULE_LABEL: Record<string, string> = {
  death_rule: '死亡规则',
  magic_rule: '力量规则',
  social_rule: '社会规则',
}

export interface WorldCollection {
  title: string
  hint: string
  /** 点击后跳转的题材筛选 */
  genre: Genre
  cover: string
}

/** 首页「编辑推荐」位：暂时指向已有题材筛选，避免出现点不动的死卡片 */
export const WORLD_COLLECTIONS: WorldCollection[] = [
  {
    title: '武侠江湖',
    hint: '刀光剑影里的恩怨与抉择',
    genre: 'wuxia',
    cover: 'linear-gradient(120deg,#5d5343 0%,#8f7c5c 55%,#c9b28a 100%)',
  },
  {
    title: '科幻未来',
    hint: '在群星之下重写人类秩序',
    genre: 'scifi',
    cover: 'linear-gradient(120deg,#3f4a55 0%,#6c8394 55%,#b9cdd8 100%)',
  },
  {
    title: '奇幻异界',
    hint: '规则由你书写，命运自我演化',
    genre: 'fantasy',
    cover: 'linear-gradient(120deg,#4b4157 0%,#7a6a8c 55%,#c3b2d2 100%)',
  },
]

/**
 * 创世殿的分步流程（设计文档 5.3 与 `docs/design/创世殿-分步创建流程.png`）。
 *
 * 四步都必须能在当前表单里走完：草稿只存在页面内存，提交仍是最后一步一次
 * `POST /worlds`，没有草稿接口。因此「孕育众生」不在这一步里 —— 初始角色与
 * 关系的联合创建还没有事务契约，把它排成一步只会让用户走到一个过不去的关卡，
 * 创建完成后去众生谱补更实际。
 *
 * `key` 决定这一步渲染哪一组字段，字段本身仍由 `WorldEditorFields` 定义。
 */
export type GenesisStepKey = 'origin' | 'land' | 'law' | 'confirm'

export const GENESIS_STEPS: Array<{ key: GenesisStepKey; title: string; hint: string }> = [
  { key: 'origin', title: '天地初定', hint: '世界之名、题材与本初的来历' },
  { key: 'land', title: '山河文明', hint: '时代、风土、力量与地理' },
  { key: 'law', title: '天地法则', hint: '生死的界限、力量的禁忌与人间秩序' },
  { key: 'confirm', title: '开启纪元', hint: '复核设定，落笔成世' },
]
