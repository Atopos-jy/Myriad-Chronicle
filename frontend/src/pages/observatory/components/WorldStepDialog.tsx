import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Field, TextArea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { storyApi } from '@/services/story'
import type { Chapter } from '@/types/domain'

interface Props {
  worldId: string
  awaitingChoice?: Chapter
  onSaved: () => void
  onClose: () => void
}

export function WorldStepDialog({ worldId, awaitingChoice, onSaved, onClose }: Props) {
  const [event, setEvent] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [chapter, setChapter] = useState<Chapter | null>(null)
  const requestId = useRef<string | null>(null)
  const pending = useRef(false)
  const rawOptions: unknown = awaitingChoice?.context.pending_options
  const options = Array.isArray(rawOptions) ? (rawOptions as unknown[]).flatMap((item) => {
    if (typeof item !== 'object' || item === null || !('id' in item) || !('label' in item)) return []
    return typeof item.id === 'string' && typeof item.label === 'string' ? [{ id: item.id, label: item.label }] : []
  }) : []

  async function run(optionId?: string) {
    if (pending.current || chapter || (awaitingChoice ? !optionId : !event.trim())) return
    pending.current = true
    setBusy(true)
    setError(null)
    try {
      let result: Chapter
      if (awaitingChoice && optionId) {
        result = (await storyApi.choose(awaitingChoice.id, optionId)).chapter
      } else {
        requestId.current ??= crypto.randomUUID()
        result = await storyApi.step(worldId, { request_id: requestId.current, event: event.trim() })
      }
      setChapter(result)
      onSaved()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '推演失败，请稍后重试')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return (
    <Modal open title="推演世界" onClose={() => { if (!pending.current) onClose() }}
      footer={chapter ? <Button onClick={onClose}>关闭</Button> : awaitingChoice ? undefined : (
        <Button loading={busy} disabled={!event.trim()} onClick={() => void run()}>开始推演</Button>
      )}>
      {chapter ? <div className="space-y-3 text-sm">
        <p role="status">本次推演已结算，事实已记入天机录。</p>
        <Link className="text-amber-800 underline" to={`/worlds/${worldId}/chronicles/${chapter.id}`}>前往万象史书</Link>
      </div> : awaitingChoice ? <div className="space-y-3 text-sm">
        <p>「{awaitingChoice.title || `第 ${awaitingChoice.chapter_index} 章`}」有待结算的选择。</p>
        {options.length ? options.map((option) => <Button key={option.id} variant="ghost" disabled={busy} onClick={() => void run(option.id)}>{option.label}</Button>) : <p role="alert">此章没有可用选项，请刷新后重试。</p>}
      </div> : <Field label="开场事件" hint="提交后先由世界 Agent 校验，再由活跃人物响应并保存结果。">
        <TextArea rows={4} maxLength={2000} disabled={busy} value={event} onChange={(e) => {
          setEvent(e.target.value)
          requestId.current = null
          setError(null)
        }} />
      </Field>}
      {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
    </Modal>
  )
}
