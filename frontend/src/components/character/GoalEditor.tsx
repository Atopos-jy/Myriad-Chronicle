/** 目标列表编辑器：长期 / 短期目标共用一张表，用 type 区分。 */

import { Button } from '../ui/Button'
import { Field, Select, TextInput } from '@/components/ui/Field'
import { useId } from 'react'
import type { Goal } from '../../types/domain'

interface Props {
  goals: Goal[]
  onChange: (next: Goal[]) => void
}

const emptyGoal = (): Goal => ({
  type: 'long',
  description: '',
  priority: 50,
  progress: 0,
  status: '进行中',
  deadline: '',
})

export function GoalEditor({ goals, onChange }: Props) {
  const editorId = useId()
  const update = (index: number, patch: Partial<Goal>) =>
    onChange(goals.map((g, i) => (i === index ? { ...g, ...patch } : g)))

  return (
    <div className="space-y-2">
      {goals.length === 0 && (
        <p className="text-xs text-stone-400">尚未设定目标。目标是角色行为的驱动力。</p>
      )}

      {goals.map((goal, index) => (
        <div
          key={index}
          className="rounded border border-stone-200 bg-white p-3 text-sm"
        >
          <div className="flex gap-2">
            <Select
              unstyled
              aria-label="目标类型"
              id={`${editorId}-${index}-type`}
              options={[{ value: 'long', label: '长期' }, { value: 'short', label: '短期' }]}
              value={goal.type}
              onChange={(e) => update(index, { type: e.target.value as Goal['type'] })}
              className="w-20 shrink-0 rounded border border-stone-300 px-2 py-1 text-xs"
            />
            <TextInput
              unstyled
              id={`${editorId}-${index}-description`}
              aria-label="目标内容"
              value={goal.description}
              onChange={(e) => update(index, { description: e.target.value })}
              placeholder="目标内容，如：寻找父亲死亡真相"
              className="min-w-0 flex-1 rounded border border-stone-300 px-2 py-1 text-sm focus:border-stone-500 focus:outline-none"
            />
            <Button variant="plain"
              type="button"
              onClick={() => onChange(goals.filter((_, i) => i !== index))}
              className="shrink-0 px-2 text-stone-400 hover:text-red-600"
              aria-label="删除目标"
            >
              ×
            </Button>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Field label="优先级" labelClassName="block text-[11px] text-stone-500">
              <TextInput unstyled
                type="number"
                value={goal.priority}
                onChange={(e) => update(index, { priority: Number(e.target.value) || 0 })}
                className="mt-0.5 w-full rounded border border-stone-300 px-2 py-1 text-xs"
              />
            </Field>
            <Field label="进度" labelClassName="block text-[11px] text-stone-500">
              <TextInput unstyled
                type="number"
                min={0}
                max={100}
                value={goal.progress}
                onChange={(e) => update(index, { progress: Number(e.target.value) || 0 })}
                className="mt-0.5 w-full rounded border border-stone-300 px-2 py-1 text-xs"
              />
            </Field>
            <Field label="状态" labelClassName="block text-[11px] text-stone-500">
              <TextInput unstyled
                value={goal.status}
                onChange={(e) => update(index, { status: e.target.value })}
                className="mt-0.5 w-full rounded border border-stone-300 px-2 py-1 text-xs"
              />
            </Field>
            <Field label="期限" labelClassName="block text-[11px] text-stone-500">
              <TextInput unstyled
                value={goal.deadline}
                onChange={(e) => update(index, { deadline: e.target.value })}
                placeholder="三天内"
                className="mt-0.5 w-full rounded border border-stone-300 px-2 py-1 text-xs"
              />
            </Field>
          </div>
        </div>
      ))}

      <Button variant="ghost" onClick={() => onChange([...goals, emptyGoal()])}>
        + 添加目标
      </Button>
    </div>
  )
}
