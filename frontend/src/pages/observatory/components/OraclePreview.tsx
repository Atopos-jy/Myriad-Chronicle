import { useState } from 'react'
import { Eye, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field, Select, TextArea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import type { Character } from '@/types/domain'

interface Props { characters: Character[]; worldName: string; onClose: () => void }
/** 本地交互稿：不调用神谕 API，不改变世界或角色。 */
export function OraclePreview({ characters, worldName, onClose }: Props) {
  const [target, setTarget] = useState('')
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState(false)
  const targetName = characters.find((c) => c.id === target)?.name ?? '整个世界'
  return (
    <Modal open title="降下神谕" subtitle="一念可动因果，落笔之前，先观其所及。" onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>收回神念</Button><Button disabled={!message.trim()} onClick={() => setPreview(true)}><Eye size={15} aria-hidden /> 预览影响范围</Button></>}>
      <div className="space-y-5">
        <p className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">界面预览：神谕执行尚未开放，本次操作不会改变世界。</p>
        <Field label="神谕对象"><Select value={target} onChange={(e) => { setTarget(e.target.value); setPreview(false) }} options={[{ value: '', label: '整个世界' }, ...characters.map((c) => ({ value: c.id, label: c.name }))]} /></Field>
        <Field label="神谕内容"><TextArea rows={4} value={message} placeholder="写下你希望传达的神谕…" onChange={(e) => { setMessage(e.target.value); setPreview(false) }} /></Field>
        {preview && <section aria-label="神谕影响预览" className="rounded border border-stone-200 bg-stone-50 p-4 text-sm text-stone-700"><h3 className="mb-3 flex items-center gap-2"><Sparkles size={16} aria-hidden /> 神谕影响预览</h3><p>所属世界：{worldName}</p><p className="mt-2">拟影响对象：{targetName}</p><p className="mt-2 whitespace-pre-wrap">神谕：{message.trim()}</p><p className="mt-3 text-xs text-stone-500">这里只展示所选对象与内容。具体后果、校验与执行机制将在业务规则确定后接入。</p></section>}
      </div>
    </Modal>
  )
}
