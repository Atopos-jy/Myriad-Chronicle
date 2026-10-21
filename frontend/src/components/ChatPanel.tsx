import { Button } from '@/components/ui/Button'
import { useState } from 'react'
import type { FormEvent } from 'react'

import type { ChatMessage } from '../types/agent'
import { TextInput } from '@/components/ui/Field'

interface Props {
  messages: ChatMessage[]
  streaming: boolean
  onSend: (message: string) => void
  onStop: () => void
}

/** 对话面板：消息列表 + 输入框，支持流式中断。 */
export function ChatPanel({ messages, streaming, onSend, onStop }: Props) {
  const [draft, setDraft] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || streaming) return
    onSend(text)
    setDraft('')
  }

  return (
    <section className="flex flex-col gap-4 rounded border border-stone-200 bg-white/60 p-4">
      <h2 className="text-sm tracking-wider text-stone-500">对话</h2>

      <div className="flex min-h-40 flex-col gap-3 rounded bg-stone-50 px-4 py-3 text-sm leading-relaxed">
        {messages.length === 0 ? (
          <span className="text-stone-400">等待输入…</span>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={
                'whitespace-pre-wrap ' +
                (message.role === 'user' ? 'text-stone-500' : 'text-stone-800')
              }
            >
              <span className="mr-2 text-[10px] tracking-wider text-stone-400">
                {message.role === 'user' ? '你' : 'Agent'}
              </span>
              {message.content}
              {message.error && <span className="text-red-600"> {message.error}</span>}
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <TextInput unstyled
          aria-label="消息"
          className="flex-1 rounded border border-stone-300 px-3 py-2 text-sm disabled:bg-stone-100"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="输入消息…"
          disabled={streaming}
        />
        {streaming ? (
          <Button variant="plain"
            type="button"
            onClick={onStop}
            className="rounded border border-stone-300 px-5 py-2 text-sm text-stone-600 hover:bg-stone-100"
          >
            停止
          </Button>
        ) : (
          <Button variant="plain"
            type="submit"
            className="rounded bg-stone-800 px-5 py-2 text-sm text-stone-50 hover:bg-stone-700"
          >
            发送
          </Button>
        )}
      </form>
    </section>
  )
}
