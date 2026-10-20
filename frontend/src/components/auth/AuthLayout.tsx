/** 登录 / 注册页共用外壳：居中卡片 + 品牌区。 */

import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface Props {
  title: string
  subtitle: string
  footer: ReactNode
  children: ReactNode
}

export function AuthLayout({ title, subtitle, footer, children }: Props) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-100 px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link to="/login" className="text-3xl tracking-[0.3em] text-stone-900">
            万象境
          </Link>
          <p className="mt-2 text-[10px] tracking-[0.2em] text-stone-400">
            MYRIAD CHRONICLE
          </p>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
          <h1 className="text-lg tracking-wide text-stone-900">{title}</h1>
          <p className="mt-1 text-xs text-stone-500">{subtitle}</p>

          <div className="mt-6">{children}</div>
        </div>

        <div className="mt-4 text-center text-xs text-stone-500">{footer}</div>
      </div>
    </div>
  )
}
