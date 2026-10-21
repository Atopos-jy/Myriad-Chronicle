/** 异步三态：加载 / 空 / 错误。各列表页复用，避免每页写一遍占位。 */

import { Button } from '@/components/ui/Button'
import type { ReactNode } from 'react'

interface LoadingProps {
  text?: string
}

export function Loading({ text = '加载中…' }: LoadingProps) {
  return <p className="py-10 text-center text-sm text-stone-400">{text}</p>
}

interface EmptyProps {
  title: string
  hint?: string
  action?: ReactNode
}

export function Empty({ title, hint, action }: EmptyProps) {
  return (
    <div className="rounded border border-dashed border-stone-300 bg-white/50 py-12 text-center">
      <p className="text-sm text-stone-500">{title}</p>
      {hint && <p className="mt-1 text-xs text-stone-400">{hint}</p>}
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
    <div className="flex items-center justify-between rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <span>{message}</span>
      {onRetry && (
        <Button variant="plain"
          type="button"
          onClick={onRetry}
          className="ml-4 rounded border border-red-300 px-2 py-1 text-xs hover:bg-red-100"
        >
          重试
        </Button>
      )}
    </div>
  )
}
