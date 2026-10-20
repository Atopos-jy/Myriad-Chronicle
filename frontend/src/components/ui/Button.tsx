/** 按钮：primary / ghost / danger 三种变体，提交中显示 loading。 */

import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'ghost' | 'danger'

const VARIANT_CLASS: Record<Variant, string> = {
  primary: 'bg-stone-800 text-white hover:bg-stone-700 border border-stone-800',
  ghost: 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-300',
  danger: 'bg-white text-red-700 hover:bg-red-50 border border-red-300',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
}

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  children,
  className = '',
  ...rest
}: Props) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`rounded px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASS[variant]} ${className}`}
    >
      {loading ? '处理中…' : children}
    </button>
  )
}
