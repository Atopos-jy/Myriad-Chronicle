import type { World, WorldCreateInput } from '@/types/domain'

/**
 * 表单自身的分区。
 *
 * 与「创世殿走到第几步」解耦：分步是页面的事，共享组件只关心渲染哪一节。
 * 页面拿自己的步骤 key 映射到这里的 section，避免共享层反向依赖页面。
 */
export type EditorSectionKey = 'origin' | 'land' | 'law'

export interface WorldEditorForm {
  name: string
  description: string
  genre: string
  era: string
  geography: string[]
  culture: string
  technologyLevel: string
  powerType: string
  powerLevel: string
  deathRule: string
  magicRule: string
  socialRule: string
  extraRules: Record<string, string>
  discoverable: boolean
  narrativeTone: string
}

export function worldEditorForm(world?: World): WorldEditorForm {
  const power = world?.setting.power_system
  return {
    name: world?.name ?? '',
    discoverable: world?.setting.discoverable === true,
    narrativeTone: world?.setting.narrative_tone ?? '',
    description: world?.description ?? '',
    genre: world?.genre ?? 'wuxia',
    era: world?.setting.era ?? '',
    geography: [...(world?.setting.geography ?? [])],
    culture: world?.setting.culture ?? '',
    technologyLevel: world?.setting.technology_level ?? '',
    powerType: typeof power?.type === 'string' ? power.type : '',
    powerLevel: typeof power?.level === 'number' ? String(power.level) : '',
    deathRule: world?.rules.death_rule ?? '',
    magicRule: world?.rules.magic_rule ?? '',
    socialRule: world?.rules.social_rule ?? '',
    extraRules: Object.fromEntries(Object.entries(world?.rules ?? {}).filter(([key]) => !['death_rule', 'magic_rule', 'social_rule'].includes(key))),
  }
}

/** 力量境界数只在填了值时校验：留空表示尚未决定，不该拦人。 */
function powerLevelError(form: WorldEditorForm): string | null {
  if (!form.powerLevel.trim()) return null
  const value = Number(form.powerLevel)
  if (!Number.isFinite(value) || value < 0) return '力量境界数须为有效的非负数字'
  return null
}

/** 分区校验：分步界面用，只拦当前这一节的必填与格式问题。 */
export function validateWorldEditorSection(
  form: WorldEditorForm,
  section: EditorSectionKey,
): string | null {
  if (section === 'origin') {
    if (!form.name.trim()) return '请填写世界名称'
    if (form.name.trim().length > 120) return '世界名称不能超过 120 个字符'
  }
  if (section === 'land') return powerLevelError(form)
  return null
}

/** 完整校验：最终提交前跑一次，覆盖所有分区的约束。 */
export function validateWorldEditor(form: WorldEditorForm): string | null {
  return (
    validateWorldEditorSection(form, 'origin') ??
    validateWorldEditorSection(form, 'land')
  )
}

export function worldEditorInput(form: WorldEditorForm, world?: World): WorldCreateInput {
  const rules: Record<string, string | null> = { ...world?.rules, ...form.extraRules }
  const editableRules = {
    death_rule: form.deathRule,
    magic_rule: form.magicRule,
    social_rule: form.socialRule,
  }
  for (const [key, value] of Object.entries(editableRules)) {
    if (value.trim()) rules[key] = value.trim()
    else if (world && Object.hasOwn(world.rules, key)) rules[key] = null
    else delete rules[key]
  }

  // PATCH 替换整个设定对象；合并原值以保留未开放编辑的扩展字段。
  const power = { ...world?.setting.power_system }
  const initial = worldEditorForm(world)
  if (!world || form.powerType !== initial.powerType) power.type = form.powerType.trim()
  if (!world || form.powerLevel !== initial.powerLevel) power.level = Number(form.powerLevel) || 0

  return {
    name: form.name.trim(),
    description: form.description.trim(),
    genre: form.genre,
    setting: {
      ...world?.setting,
      era: form.era.trim(),
      geography: form.geography,
      culture: form.culture.trim(),
      technology_level: form.technologyLevel.trim(),
      power_system: power,
      discoverable: form.discoverable,
      narrative_tone: form.narrativeTone.trim(),
    },
    rules,
  }
}
