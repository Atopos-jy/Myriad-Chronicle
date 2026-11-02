/**
 * 侧边浮动抽屉：Radix Dialog 提供焦点陷阱、Esc 与遮罩关闭，从右侧滑入。
 *
 * 移动端把顶栏导航收进来，避免在窄屏横向排布多个入口。
 * 进出场动效集中写在 `index.css` 的 `.ui-drawer-*`，与其它弹层节奏一致。
 */

import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'

interface Props {
  open: boolean
  /** 抽屉标题，同时作为无障碍名称 */
  title: string
  onClose: () => void
  children: ReactNode
  /** 宽度类；默认是窄导航抽屉，地点档案等宽内容由调用方指定 */
  widthClass?: string
  /** 关闭按钮的无障碍名称，默认「关闭」 */
  closeLabel?: string
}

export function Drawer({
  open,
  title,
  onClose,
  children,
  widthClass = 'w-[min(84vw,320px)]',
  closeLabel = '关闭',
}: Props) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="ui-overlay ui-drawer-overlay fixed inset-0 z-90 bg-[#050a0cbf] backdrop-blur-[2px]" />

        <DialogPrimitive.Content
          className={
            `ui-drawer-content fixed inset-y-0 right-0 z-90 flex ${widthClass} flex-col ` +
            'border-l border-[#c9a66e38] bg-[#0c1418] text-[#e7dfcf] ' +
            'shadow-[-24px_0_48px_-32px_#000] focus:outline-none'
          }
        >
          <header className="flex shrink-0 items-center justify-between border-b border-[#c9a66e2e] px-5 py-4">
            <DialogPrimitive.Title className="text-[11px] tracking-[3px] text-[#b4a382]">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              className="inline-flex min-h-8! min-w-8! items-center justify-center rounded p-1! text-[#b5ac9d] transition hover:bg-[#dac09113] hover:text-[#f7dfb6]"
              aria-label={closeLabel}
            >
              <X size={18} />
            </DialogPrimitive.Close>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
