/**
 * 弹窗：Radix Dialog 提供焦点陷阱、滚动锁定、Esc 与遮罩关闭，样式沿用 stone。
 * 对外 props 未变（open / title / subtitle / onClose / footer / children）。
 */

import * as DialogPrimitive from '@radix-ui/react-dialog'
import { useId, type ReactNode } from 'react'

interface Props {
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  footer?: ReactNode
  children: ReactNode
}

export function Modal({ open, title, subtitle, onClose, footer, children }: Props) {
  const descriptionId = useId()

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogPrimitive.Portal>
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-6">
          <DialogPrimitive.Overlay className="ui-overlay absolute inset-0 bg-stone-900/40" />

          <DialogPrimitive.Content
            aria-describedby={subtitle ? descriptionId : undefined}
            className={
              'ui-dialog-content relative flex max-h-[calc(100vh-3rem)] w-full max-w-2xl ' +
              'flex-col rounded-lg border border-stone-200 bg-white shadow-xl focus:outline-none'
            }
          >
            <header className="flex items-start justify-between border-b border-stone-200 px-6 py-4">
              <div>
                <DialogPrimitive.Title className="text-lg tracking-wide text-stone-900">
                  {title}
                </DialogPrimitive.Title>
                {subtitle && (
                  <DialogPrimitive.Description
                    id={descriptionId}
                    className="mt-0.5 text-xs text-stone-500"
                  >
                    {subtitle}
                  </DialogPrimitive.Description>
                )}
              </div>
              <DialogPrimitive.Close
                className="rounded text-stone-400 transition hover:text-stone-700 focus-visible:ring-2 focus-visible:ring-stone-300 focus-visible:outline-none"
                aria-label="关闭"
              >
                ✕
              </DialogPrimitive.Close>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>

            {footer && (
              <footer className="flex justify-end gap-2 border-t border-stone-200 px-6 py-4">
                {footer}
              </footer>
            )}
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
