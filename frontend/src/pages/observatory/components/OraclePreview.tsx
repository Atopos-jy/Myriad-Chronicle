import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Field, Select, TextArea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { storyApi } from '@/services/story'
import type { Chapter, Character } from '@/types/domain'

interface Props {
  characters: Character[]
  worldId: string
  onSaved: () => void
  onClose: () => void
}

export function OraclePreview({ characters, worldId, onSaved, onClose }: Props) {
  const [target, setTarget] = useState('')
  const [message, setMessage] = useState('')
  const [result, setResult] = useState<Awaited<ReturnType<typeof storyApi.checkEvent>> | null>(null)
  const [busy, setBusy] = useState(false)
  const [sending, setSending] = useState(false)
  const [chapter, setChapter] = useState<Chapter | null>(null)
  const [error, setError] = useState<string | null>(null)
  const pending = useRef(false)
  const requestId = useRef<string | null>(null)
  const activeCharacters = characters.filter((character) => character.status === 'active')
  const options = [{ value: '', label: '全体活跃人物' }, ...activeCharacters.map((character) => ({
    value: character.id, label: character.name,
  }))]

  async function check() {
    if (!message.trim() || pending.current) return
    pending.current = true
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      setResult(await storyApi.checkEvent(worldId, {
        event: message.trim(),
        participants: target ? [target] : [],
      }))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '暂时无法校验神谕')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  async function send() {
    if (!message.trim() || pending.current || !result?.allowed || result.checked_by === 'fallback') return
    pending.current = true
    setBusy(true)
    setSending(true)
    setError(null)
    try {
      requestId.current ??= crypto.randomUUID()
      setChapter(await storyApi.step(worldId, {
        request_id: requestId.current,
        kind: 'oracle',
        event: message.trim(),
        participants: target ? [target] : [],
      }))
      onSaved()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '神谕传达失败')
    } finally {
      pending.current = false
      setSending(false)
      setBusy(false)
    }
  }

  if (chapter) return (
    <Modal open title="神谕已传达" onClose={onClose} footer={<Button onClick={onClose}>关闭</Button>}>
      <p role="status" className="text-sm text-stone-700">神谕与人物响应已记入天机录。</p>
      <Link className="mt-3 inline-block text-sm text-amber-800 underline" to={`/worlds/${worldId}/chronicles/${chapter.id}`}>前往万象史书</Link>
    </Modal>
  )

  return (
    <Modal open title="降下神谕" subtitle="校验通过后，可将神谕传达给所选人物。" onClose={() => { if (!pending.current) onClose() }}
      footer={<>
        <Button variant="ghost" loading={busy && !sending} disabled={busy || !message.trim()} onClick={() => void check()}>校验神谕</Button>
        <Button loading={sending} disabled={busy || !result?.allowed || result.checked_by === 'fallback'} onClick={() => void send()}>传达神谕</Button>
      </>}>
      <div className="space-y-5 text-sm text-stone-700">
        <Field label="神谕对象">
          <Select disabled={busy} value={target} options={options} onChange={(event) => {
            setTarget(event.target.value)
            requestId.current = null
            setResult(null)
            setError(null)
          }} />
        </Field>
        <Field label="神谕内容">
          <TextArea rows={4} maxLength={2000} disabled={busy} value={message} onChange={(event) => {
            setMessage(event.target.value)
            requestId.current = null
            setResult(null)
            setError(null)
          }} />
        </Field>
        {error && <p role="alert" className="text-red-800">{error}</p>}
        {result && <div role="status" className="space-y-2 rounded border border-stone-300 p-4">
          <p>{result.checked_by === 'fallback' ? '本次未取得世界 Agent 的校验结论' : result.allowed ? '规则校验通过' : '规则校验未通过'}</p>
          {result.reason && <p>{result.reason}</p>}
          {result.violations.length > 0 && <ul className="list-disc pl-5">{result.violations.map((item, index) => <li key={index}>{item}</li>)}</ul>}
        </div>}
      </div>
    </Modal>
  )
}
