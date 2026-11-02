import { Button } from '@/components/ui/Button'
import { TextInput } from '@/components/ui/Field'
import { CREATOR_OUTLINE_BUTTON } from '@/constants/creator-theme'
import { useState } from 'react'
import type { FormEvent } from 'react'

import type { ChatMessage } from '@/types/agent'

interface Props {
  messages: ChatMessage[]
  streaming: boolean
  onSend: (message: string) => void
  onStop: () => void
}

const PANEL = 'flex flex-col gap-4 rounded-[4px] border border-[#c9a66e2e] bg-[#111c21] p-4'

const INPUT =
  'flex-1 rounded-[3px] border border-[#9f8a6535]! bg-[#0c151a]! px-3 text-sm! ' +
  'text-[#e7dfcf]! placeholder:text-[#7d8783]! ' +
  'focus:border-[#d9b783]! disabled:text-[#7d8783]!'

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
    <section className={PANEL}>
      <h2 className="text-sm tracking-[3px] text-[#c5bda9]">对话</h2>

      <div className="flex min-h-40 flex-col gap-3 rounded-[3px] border border-[#c9a66e1f] bg-[#0c151a] px-4 py-3 text-sm leading-relaxed">
        {messages.length === 0 ? (
          <span className="text-[#7d8783]">等待输入…</span>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={
                'whitespace-pre-wrap wrap-anywhere ' +
                (message.role === 'user' ? 'text-[#a7b0a9]' : 'text-[#e7dfcf]')
              }
            >
              <span className="mr-2 text-[10px] tracking-wider text-[#8e9a95]">
                {message.role === 'user' ? '你' : 'Agent'}
              </span>
              {message.content}
              {message.error && <span className="text-[#e3a592]"> {message.error}</span>}
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <TextInput
          unstyled
          aria-label="消息"
          className={INPUT}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="输入消息…"
          disabled={streaming}
        />
        {streaming ? (
          <Button variant="plain" type="button" onClick={onStop} className={CREATOR_OUTLINE_BUTTON}>
            停止
          </Button>
        ) : (
          <Button variant="plain" type="submit" className={CREATOR_OUTLINE_BUTTON}>
            发送
          </Button>
        )}
      </form>
    </section>
  )
}
