/** 新建章节：章节号默认接着已有的最大号递增，标题可留空。 */

import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Field, TextInput } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { storyApi } from '@/services/story'
import type { Chapter } from '@/types/domain'

interface ChapterCreateDialogProps {
  open: boolean
  worldId: string
  /** 现有章节，用来推算默认章节号 */
  chapters: Chapter[]
  onClose: () => void
  onCreated: (chapter: Chapter) => void
}

export function ChapterCreateDialog({
  open,
  worldId,
  chapters,
  onClose,
  onCreated,
}: ChapterCreateDialogProps) {
  const nextIndex = chapters.reduce((max, c) => Math.max(max, c.chapter_index), 0) + 1
  const [index, setIndex] = useState(String(nextIndex))
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // 每次打开都按最新的章节列表重置，避免沿用上次的输入
  useEffect(() => {
    if (!open) return
    setIndex(String(nextIndex))
    setTitle('')
    setError(null)
  }, [open, nextIndex])

  const parsed = Number.parseInt(index, 10)
  const indexValid = Number.isInteger(parsed) && parsed >= 1

  const handleSubmit = async () => {
    if (!indexValid) {
      setError('章节号必须是大于 0 的整数')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const chapter = await storyApi.createChapter(worldId, {
        chapter_index: parsed,
        title: title.trim(),
      })
      onCreated(chapter)
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : '新建章节失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      title="新建章节"
      subtitle="章节从「待机」状态开始，写下开场事件后即可推进"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" type="button" onClick={onClose} disabled={saving}>
            取消
          </Button>
          <Button type="button" loading={saving} onClick={() => void handleSubmit()}>
            创建
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="章节号">
          <TextInput
            value={index}
            onChange={(e) => setIndex(e.target.value)}
            placeholder="如：1"
            inputMode="numeric"
          />
        </Field>
        <Field label="标题" hint="可以留空，之后再补">
          <TextInput
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="如：雨夜来客"
            maxLength={120}
            autoFocus
          />
        </Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </Modal>
  )
}
