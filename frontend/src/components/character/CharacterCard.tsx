/** 角色卡片：展示身份摘要、人格特征、当前情绪与目标数。 */

import { Button } from '@/components/ui/Button'
import { CHARACTER_STATUS_LABEL, type Character } from '../../types/domain'

interface Props {
  character: Character
  onEdit: (character: Character) => void
  onDelete: (character: Character) => void
  onAct: (character: Character) => void
}

/** 情绪强度条：0~100 映射为宽度百分比。 */
function EmotionBar({ emotion, intensity }: { emotion: string; intensity: number }) {
  const pct = Math.max(0, Math.min(100, intensity))
  return (
    <div>
      <div className="flex justify-between text-[11px] text-stone-500">
        <span>{emotion}</span>
        <span className="text-stone-400">{pct}</span>
      </div>
      <div className="mt-1 h-1 w-full rounded bg-stone-200">
        <div className="h-1 rounded bg-stone-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function CharacterCard({ character, onEdit, onDelete, onAct }: Props) {
  const { identity, personality, emotion_state: emotion, goals } = character
  const longGoals = goals.filter((g) => g.type === 'long')

  return (
    <article className="group relative rounded-lg border border-stone-200 bg-white p-5 transition hover:border-stone-400 hover:shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg tracking-wide text-stone-900">{character.name}</h3>
          <p className="mt-0.5 text-xs text-stone-500">
            {[identity?.occupation, identity?.origin].filter(Boolean).join(' · ') || '未设定身份'}
          </p>
        </div>
        <span
          className={`shrink-0 rounded px-2 py-0.5 text-[11px] ${
            character.status === 'active'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-stone-100 text-stone-500'
          }`}
        >
          {CHARACTER_STATUS_LABEL[character.status] ?? character.status}
        </span>
      </div>

      {identity?.public_identity && (
        <p className="mt-3 text-xs leading-5 text-stone-500">
          公开身份：{identity.public_identity}
        </p>
      )}

      {personality && personality.traits.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {personality.traits.slice(0, 4).map((trait) => (
            <span
              key={trait}
              className="rounded bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600"
            >
              {trait}
            </span>
          ))}
          {personality.traits.length > 4 && (
            <span className="text-[11px] text-stone-400">
              +{personality.traits.length - 4}
            </span>
          )}
        </div>
      )}

      {emotion && (
        <div className="mt-4">
          <EmotionBar emotion={emotion.primary_emotion} intensity={emotion.intensity} />
        </div>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-400">
        <span>{longGoals.length > 0 ? `长期目标 ${longGoals.length} 项` : '未设定目标'}</span>
        <span className="hidden gap-2 group-hover:flex">
          <Button variant="plain"
            type="button"
            onClick={() => onAct(character)}
            className="text-stone-500 hover:text-stone-900"
          >
            行动
          </Button>
          <Button variant="plain"
            type="button"
            onClick={() => onEdit(character)}
            className="text-stone-500 hover:text-stone-900"
          >
            编辑
          </Button>
          <Button variant="plain"
            type="button"
            onClick={() => onDelete(character)}
            className="text-stone-500 hover:text-red-600"
          >
            删除
          </Button>
        </span>
      </div>
    </article>
  )
}
