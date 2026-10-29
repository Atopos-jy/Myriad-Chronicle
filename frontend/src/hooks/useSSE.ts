/**
 * 通用 SSE 读取 hook：POST + fetch + ReadableStream，不含任何业务语义。
 *
 * 浏览器原生 EventSource 只支持 GET，而后端是 POST + text/event-stream，
 * 因此用 fetch 读取流、手动按空行切分 SSE 帧。
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { authHeaders, responseError } from '@/services/http'

export interface UseSSEOptions<T> {
  /** 收到一条完整 data: 帧（已 JSON.parse）时回调 */
  onMessage: (data: T) => void
  /** 流结束（正常读完或主动 stop）时回调 */
  onClose?: () => void
  /** 网络 / 解析错误时回调（主动 stop 不触发） */
  onError?: (error: Error) => void
}

export interface UseSSEResult {
  streaming: boolean
  error: Error | null
  /** 发起一次 POST-SSE；返回的 Promise 在流结束后 resolve */
  start: (url: string, body: unknown) => Promise<void>
  /** 主动中止当前流 */
  stop: () => void
}

export function useSSE<T>(options: UseSSEOptions<T>): UseSSEResult {
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  // 用 ref 保存最新回调，避免 start 的闭包读到过期的回调
  const optionsRef = useRef(options)
  useEffect(() => {
    optionsRef.current = options
  }, [options])

  // 卸载时中止未完成的流，防止泄漏
  useEffect(() => () => controllerRef.current?.abort(), [])

  const stop = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null
    setStreaming(false)
  }, [])

  const start = useCallback(async (url: string, body: unknown) => {
    // 先打断上一条未完成的流
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setStreaming(true)
    setError(null)

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(body),
        signal: controller.signal,
      })
      if (!res.ok) throw await responseError(res)
      if (!res.body) throw new Error('未收到事件流')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        // SSE 事件帧以空行分隔；最后一段可能不完整，留在 buffer 里
        const frames = buffer.split(/\r?\n\r?\n/)
        buffer = frames.pop() ?? ''

        for (const frame of frames) {
          const dataLines = frame.split(/\r?\n/).filter((line) => line.startsWith('data:'))
          if (!dataLines.length) continue // 忽略 : ping 之类的保活注释
          const data = dataLines.map((line) => line.slice(5).replace(/^ /, '')).join('\n')
          optionsRef.current.onMessage(JSON.parse(data) as T)
        }
      }
    } catch (err) {
      // 主动 abort 不算错误
      if (err instanceof Error && err.name === 'AbortError') return
      const e = err instanceof Error ? err : new Error(String(err))
      setError(e)
      optionsRef.current.onError?.(e)
    } finally {
      setStreaming(false)
      controllerRef.current = null
      optionsRef.current.onClose?.()
    }
  }, [])

  return { streaming, error, start, stop }
}
