/** 条件行为规则编辑器：每条为 { condition, action }。 */

import { Button } from '../ui/Button'
import { TextInput } from '@/components/ui/Field'
import { useId } from 'react'

interface Props {
  rules: Array<Record<string, unknown>>
  onChange: (next: Array<Record<string, unknown>>) => void
}

export function ConditionalRulesEditor({ rules, onChange }: Props) {
  const editorId = useId()
  const update = (index: number, key: 'condition' | 'action', value: string) =>
    onChange(
      rules.map((rule, i) => (i === index ? { ...rule, [key]: value } : rule)),
    )

  return (
    <div className="space-y-2">
      {rules.length === 0 && (
        <p className="text-xs text-stone-400">
          条件规则形如「伙伴受到攻击 → 优先救援」，用于表达情境化的行为倾向。
        </p>
      )}

      {rules.map((rule, index) => (
        <div key={index} className="flex items-center gap-2">
          <TextInput unstyled
            id={`${editorId}-${index}-condition`}
            aria-label="条件"
            value={String(rule.condition ?? '')}
            onChange={(e) => update(index, 'condition', e.target.value)}
            placeholder="条件：伙伴受到攻击"
            className="min-w-0 flex-1 rounded border border-stone-300 px-2 py-1 text-sm focus:border-stone-500 focus:outline-none"
          />
          <span className="shrink-0 text-stone-400">→</span>
          <TextInput unstyled
            id={`${editorId}-${index}-action`}
            aria-label="条件对应的行动"
            value={String(rule.action ?? '')}
            onChange={(e) => update(index, 'action', e.target.value)}
            placeholder="行动：优先救援"
            className="min-w-0 flex-1 rounded border border-stone-300 px-2 py-1 text-sm focus:border-stone-500 focus:outline-none"
          />
          <Button variant="plain"
            type="button"
            onClick={() => onChange(rules.filter((_, i) => i !== index))}
            className="shrink-0 px-2 text-stone-400 hover:text-red-600"
            aria-label="删除条件规则"
          >
            ×
          </Button>
        </div>
      ))}

      <Button
        variant="ghost"
        onClick={() => onChange([...rules, { condition: '', action: '' }])}
      >
        + 添加条件规则
      </Button>
    </div>
  )
}
