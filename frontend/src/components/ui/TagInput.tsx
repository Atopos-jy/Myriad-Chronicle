/**
 * 字符串数组输入：人格特征、行为规则、地理信息等 list[str] 字段都用它。
 * 回车或逗号提交一个标签，点 × 删除。
 */

import { Button } from '@/components/ui/Button'
import { useState } from 'react'

import { useFieldId } from './field-context'
import { TextInput } from '@/components/ui/Field'

interface Props {
  value: string[]
  onChange: (next: string[]) => void
  placeholder?: string
  disabled?: boolean
  /** 供调用方接入主题配色，例如深色表单 */
  className?: string
}

export function TagInput({ value, onChange, placeholder, disabled, className = '' }: Props) {
  const [draft, setDraft] = useState('')
  const fieldId = useFieldId()

  const commit = () => {
    const text = draft.trim()
    if (!text) return
    // 允许一次粘贴「坚毅, 沉默」这类逗号分隔内容
    const parts = text
      .split(/[,，]/)
      .map((s) => s.trim())
      .filter(Boolean)
    const merged = [...value]
    for (const part of parts) {
      if (!merged.includes(part)) merged.push(part)
    }
    onChange(merged)
    setDraft('')
  }

  return (
    <div
      className={`rounded border border-stone-300 bg-white px-2 py-1.5 ${
        disabled ? 'bg-stone-100' : ''
      } ${className}`}
    >
      <div className="flex flex-wrap gap-1.5">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded bg-stone-100 px-2 py-0.5 text-xs text-stone-700"
          >
            {tag}
            {!disabled && (
              <Button variant="plain"
                type="button"
                onClick={() => onChange(value.filter((t) => t !== tag))}
                className="text-stone-400 hover:text-red-600"
                aria-label={`删除 ${tag}`}
              >
                ×
              </Button>
            )}
          </span>
        ))}
        {!disabled && (
          <TextInput unstyled
            id={fieldId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',' || e.key === '，') {
                e.preventDefault()
                commit()
              }
              // 空内容按退格删除末尾标签
              if (e.key === 'Backspace' && !draft && value.length > 0) {
                onChange(value.slice(0, -1))
              }
            }}
            onBlur={commit}
            placeholder={value.length === 0 ? placeholder : ''}
            className="min-w-24 flex-1 bg-transparent px-1 py-0.5 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none"
          />
        )}
      </div>
    </div>
  )
}
