/** 新增记忆弹窗：记忆挂在角色下，需先选角色。 */

import { useEffect, useState } from 'react'

import { Button } from '../ui/Button'
import { Field, Select, TextArea } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { TagInput } from '../ui/TagInput'
import { memoryApi } from '../../services/memory'
import type { Character, CharacterMemory, MemoryType } from '../../types/domain'

const TYPE_OPTIONS = [
  { value: 'long_term', label: '长期记忆 · 重要经历' },
  { value: 'short_term', label: '短期记忆 · 当前上下文' },
  { value: 'core_fact', label: '核心事实 · 不可改变' },
]

interface Props {
  open: boolean
  characters: Character[]
  defaultCharacterId?: string
  onClose: () => void
  onCreated: (memory: CharacterMemory) => void
}

export function MemoryDialog({
  open,
  characters,
  defaultCharacterId,
  onClose,
  onCreated,
}: Props) {
  const [characterId, setCharacterId] = useState('')
  const [memoryType, setMemoryType] = useState<MemoryType>('long_term')
  const [content, setContent] = useState('')
  const [importance, setImportance] = useState(70)
  const [emotionTag, setEmotionTag] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 每次打开重置，避免沿用上次输入
  useEffect(() => {
    if (!open) return
    setCharacterId(defaultCharacterId ?? characters[0]?.id ?? '')
    setMemoryType('long_term')
    setContent('')
    setImportance(70)
    setEmotionTag([])
    setError(null)
  }, [open, defaultCharacterId, characters])

  const handleSubmit = async () => {
    if (!characterId) {
      setError('请选择角色')
      return
    }
    if (!content.trim()) {
      setError('请填写记忆内容')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const memory = await memoryApi.create(characterId, {
        memory_type: memoryType,
        content: content.trim(),
        importance,
        emotion_tag: emotionTag,
      })
      onCreated(memory)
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
      title="新增记忆"
      subtitle="记忆决定角色记得什么，是长期一致性的基础"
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
        <Field label="所属角色">
          <Select
            options={characters.map((c) => ({ value: c.id, label: c.name }))}
            value={characterId}
            onChange={(e) => setCharacterId(e.target.value)}
          />
        </Field>

        <Field label="记忆类型">
          <Select
            options={TYPE_OPTIONS}
            value={memoryType}
            onChange={(e) => setMemoryType(e.target.value as MemoryType)}
          />
        </Field>

        <Field label="记忆内容">
          <TextArea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="如：沈月曾救过林寒"
            autoFocus
          />
        </Field>

        <Field label={`重要度 ${importance}`} hint="越高的记忆越容易被检索命中">
          <input
            type="range"
            min={0}
            max={100}
            value={importance}
            onChange={(e) => setImportance(Number(e.target.value))}
            className="mt-2 w-full accent-stone-700"
          />
        </Field>

        <Field label="情感标签">
          <TagInput
            value={emotionTag}
            onChange={setEmotionTag}
            placeholder="感激、愤怒、遗憾"
          />
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </Modal>
  )
}
