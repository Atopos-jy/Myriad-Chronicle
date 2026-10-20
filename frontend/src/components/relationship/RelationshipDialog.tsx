/** 新建关系弹窗：在两位角色间建立一条有向关系。 */

import { useEffect, useState } from 'react'

import { Button } from '../ui/Button'
import { Field, Select, TextArea } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { relationshipsApi } from '../../services/relationships'
import type { Character, Relationship } from '../../types/domain'

const TYPE_OPTIONS = [
  { value: '盟友', label: '盟友' },
  { value: '敌对', label: '敌对' },
  { value: '师徒', label: '师徒' },
  { value: '血亲', label: '血亲' },
  { value: '恋人', label: '恋人' },
  { value: '相识', label: '相识' },
]

interface Props {
  open: boolean
  characters: Character[]
  defaultFromId?: string
  onClose: () => void
  onCreated: (relationship: Relationship) => void
}

export function RelationshipDialog({
  open,
  characters,
  defaultFromId,
  onClose,
  onCreated,
}: Props) {
  const options = characters.map((c) => ({ value: c.id, label: c.name }))

  const [fromId, setFromId] = useState('')
  const [toId, setToId] = useState('')
  const [type, setType] = useState('相识')
  const [trust, setTrust] = useState(0)
  const [intimacy, setIntimacy] = useState(0)
  const [summary, setSummary] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 每次打开重置为默认主体，避免沿用上次的选择
  useEffect(() => {
    if (!open) return
    setFromId(defaultFromId ?? characters[0]?.id ?? '')
    setToId(characters.find((c) => c.id !== defaultFromId)?.id ?? '')
    setType('相识')
    setTrust(0)
    setIntimacy(0)
    setSummary('')
    setError(null)
  }, [open, defaultFromId, characters])

  const handleSubmit = async () => {
    if (!fromId || !toId) {
      setError('请选择关系主体与对象')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const rel = await relationshipsApi.create(fromId, {
        to_character_id: toId,
        type,
        trust,
        intimacy,
        summary: summary.trim(),
      })
      onCreated(rel)
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="新建关系"
      subtitle="关系是有向的：A 对 B 的信任度与 B 对 A 可以不同"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button loading={submitting} onClick={() => void handleSubmit()}>
            创建
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="关系主体">
            <Select options={options} value={fromId} onChange={(e) => setFromId(e.target.value)} />
          </Field>
          <Field label="关系对象">
            <Select options={options} value={toId} onChange={(e) => setToId(e.target.value)} />
          </Field>
        </div>

        <Field label="关系类型">
          <Select options={TYPE_OPTIONS} value={type} onChange={(e) => setType(e.target.value)} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`信任度 ${trust}`}>
            <input
              type="range"
              min={-100}
              max={100}
              value={trust}
              onChange={(e) => setTrust(Number(e.target.value))}
              className="mt-2 w-full accent-stone-700"
            />
          </Field>
          <Field label={`亲密度 ${intimacy}`}>
            <input
              type="range"
              min={-100}
              max={100}
              value={intimacy}
              onChange={(e) => setIntimacy(Number(e.target.value))}
              className="mt-2 w-full accent-stone-700"
            />
          </Field>
        </div>

        <Field label="关系摘要">
          <TextArea
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="沈月曾救过林寒"
          />
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </Modal>
  )
}
