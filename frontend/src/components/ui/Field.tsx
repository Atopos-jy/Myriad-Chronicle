/**
 * 表单基础件：标签 + 受控输入。
 * 统一 stone 素雅风，页面层不各写一遍 className。
 */

import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'

const INPUT_CLASS =
  'w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 ' +
  'placeholder:text-stone-400 focus:border-stone-500 focus:outline-none ' +
  'disabled:bg-stone-100 disabled:text-stone-400'

interface FieldProps {
  label: string
  hint?: string
  children: ReactNode
}

/** 标签行 + 控件，纵向排布。 */
export function Field({ label, hint, children }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs tracking-wider text-stone-500">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-stone-400">{hint}</span>}
    </label>
  )
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${INPUT_CLASS} ${props.className ?? ''}`} />
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${INPUT_CLASS} resize-y ${props.className ?? ''}`} />
}

export function Select({
  options,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  options: Array<{ value: string; label: string }>
}) {
  return (
    <select {...props} className={`${INPUT_CLASS} ${props.className ?? ''}`}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
