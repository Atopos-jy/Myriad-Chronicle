/** 异步三态：加载 / 空 / 错误。各列表页复用，避免每页写一遍占位。 */

import { Button } from '@/components/ui/Button'
import type { ReactNode } from 'react'

interface LoadingProps {
  text?: string
}

export function Loading({ text = '加载中…' }: LoadingProps) {
  return <p className="py-10 text-center text-sm text-[#8e9a95]">{text}</p>
}

interface EmptyProps {
  title: string
  hint?: string
  action?: ReactNode
}

export function Empty({ title, hint, action }: EmptyProps) {
  return (
    <div className="rounded-[4px] border border-dashed border-[#60727356] bg-[#ffffff04] py-12 text-center">
      <p className="text-sm text-[#b3bcb4]">{title}</p>
      {hint && <p className="mt-1 text-xs text-[#8e9a95]">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

interface ErrorBarProps {
  message: string
  onRetry?: () => void
}

export function ErrorBar({ message, onRetry }: ErrorBarProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[4px] border border-[#aa6a575b] bg-[#aa6a5710] px-4 py-3 text-[13px] text-[#e2b8a4]">
      <span className="wrap-anywhere">{message}</span>
      {onRetry && (
        <Button
          variant="plain"
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-[3px] border border-[#aa6a5766] px-2! py-1! text-xs text-[#e2b8a4] hover:bg-[#aa6a571f]"
        >
          重试
        </Button>
      )}
    </div>
  )
}
