/** 世界详情页头部：名称、设定摘要、简介与规则标签。 */

import { genreLabel, RULE_LABEL } from '@/constants/world'
import type { World } from '@/types/domain'

interface WorldHeaderProps {
  world: World
}

/** 把结构化 setting 拼成一行可读文本。 */
function summarizeSetting(world: World): string {
  const { setting } = world
  const parts: string[] = []
  if (setting.era) parts.push(setting.era)
  if (setting.culture) parts.push(setting.culture)
  if (setting.technology_level) parts.push(setting.technology_level)
  const power = setting.power_system
  if (power && typeof power.type === 'string' && power.type) {
    parts.push(power.level ? `${power.type} · ${power.level} 境` : power.type)
  }
  if (setting.geography?.length) parts.push(setting.geography.join(' / '))
  return parts.join(' · ')
}

export function WorldHeader({ world }: WorldHeaderProps) {
  const settingLine = summarizeSetting(world)
  const rules = Object.entries(world.rules)

  return (
    <header className="mt-3 border-b border-stone-300 pb-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl tracking-widest text-stone-900">{world.name}</h2>
          {settingLine && <p className="mt-1 text-sm text-stone-500">{settingLine}</p>}
        </div>
        <span className="shrink-0 rounded bg-stone-100 px-2 py-1 text-xs text-stone-500">
          {genreLabel(world.genre)}
        </span>
      </div>

      {world.description && (
        <p className="mt-3 text-sm leading-6 text-stone-600">{world.description}</p>
      )}

      {rules.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {rules.map(([key, value]) => (
            <span
              key={key}
              className="rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] text-stone-600"
            >
              {RULE_LABEL[key] ?? key}：{value}
            </span>
          ))}
        </div>
      )}
    </header>
  )
}
