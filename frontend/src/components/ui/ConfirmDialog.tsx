/** 删除确认：Radix Alert Dialog 管理焦点、键盘取消和确认语义。 */

import * as AlertDialog from '@radix-ui/react-alert-dialog'

import { Button } from '@/components/ui/Button'

interface Props {
  message: string | null
  onResolve: (confirmed: boolean) => void
  onCloseAutoFocus: (event: Event) => void
}

export function ConfirmDialog({ message, onResolve, onCloseAutoFocus }: Props) {
  return (
    <AlertDialog.Root
      open={message !== null}
      onOpenChange={(open) => {
        if (!open) onResolve(false)
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="ui-overlay fixed inset-0 z-[70] bg-stone-900/40" />
        <AlertDialog.Content
          onCloseAutoFocus={onCloseAutoFocus}
          className="ui-dialog-content fixed left-1/2 top-1/2 z-[71] w-[calc(100%-3rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-stone-200 bg-white p-6 shadow-xl focus:outline-none"
        >
          <AlertDialog.Title className="text-lg tracking-wide text-stone-900">确认删除</AlertDialog.Title>
          <AlertDialog.Description className="mt-3 text-sm leading-6 text-stone-600">
            {message}
          </AlertDialog.Description>
          <div className="mt-5 flex justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="ghost" onClick={() => onResolve(false)}>
                取消
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button type="button" variant="danger" onClick={() => onResolve(true)}>
                删除
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
