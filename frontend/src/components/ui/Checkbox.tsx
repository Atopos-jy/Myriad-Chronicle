/**
 * 复选框：Radix Checkbox 负责键盘与 aria 语义，样式沿用 stone。
 * 标签与控件通过 useId 关联，点击文字也能切换。
 */

import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { useId } from 'react'

interface Props {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  label: string
  disabled?: boolean
}

export function Checkbox({ checked, onCheckedChange, label, disabled }: Props) {
  const id = useId()

  return (
    <div className="flex items-center gap-2">
      <CheckboxPrimitive.Root
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onCheckedChange(next === true)}
        className={
          'flex h-4 w-4 shrink-0 items-center justify-center rounded border border-stone-300 bg-white ' +
          'transition focus-visible:ring-2 focus-visible:ring-stone-300 focus-visible:outline-none ' +
          'data-[state=checked]:border-stone-800 data-[state=checked]:bg-stone-800 ' +
          'disabled:cursor-not-allowed disabled:bg-stone-100'
        }
      >
        <CheckboxPrimitive.Indicator className="text-white">
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M2.5 6.2 4.8 8.5 9.5 3.8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <label
        htmlFor={id}
        className={`cursor-pointer select-none text-sm ${
          disabled ? 'text-stone-400' : 'text-stone-700'
        }`}
      >
        {label}
      </label>
    </div>
  )
}
