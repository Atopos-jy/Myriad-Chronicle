/** Promise 形式的受控确认框，调用方确认后才继续原有删除流程。 */

import { useCallback, useEffect, useRef, useState } from 'react'

import { ConfirmDialog } from '@/components/ui/ConfirmDialog'

export function useConfirm() {
  const [message, setMessage] = useState<string | null>(null)
  const resolver = useRef<((confirmed: boolean) => void) | null>(null)
  const trigger = useRef<HTMLElement | null>(null)

  const resolve = useCallback((confirmed: boolean) => {
    const pending = resolver.current
    resolver.current = null
    setMessage(null)
    pending?.(confirmed)
  }, [])

  const confirm = useCallback((nextMessage: string): Promise<boolean> => {
    resolver.current?.(false)
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    return new Promise((done) => {
      resolver.current = done
      setMessage(nextMessage)
    })
  }, [])

  // 路由切换后取消悬挂确认，避免确认已卸载页面的删除操作。
  useEffect(() => () => {
    resolver.current?.(false)
    resolver.current = null
  }, [])

  const restoreFocus = useCallback((event: Event) => {
    event.preventDefault()
    trigger.current?.focus()
  }, [])

  return {
    confirm,
    confirmationDialog: <ConfirmDialog message={message} onResolve={resolve} onCloseAutoFocus={restoreFocus} />,
  }
}
