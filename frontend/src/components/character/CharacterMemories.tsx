/**
 * 角色记忆列表：档案抽屉与完整人物档案页共用。
 *
 * 两处底色不同（弹窗为浅色、档案页为墨色），用 `tone` 切换配色，
 * 与 `Select` 的 tone 约定保持一致，调用方不必各自拼样式。
 */

import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { memoryApi } from '@/services/memory'
import { MEMORY_TYPE_LABEL, type CharacterMemory } from '@/types/domain'

type Tone = 'light' | 'dark'

interface ToneClasses {
  item: string
  title: string
  meta: string
  body: string
  tag: string
}

const TONE: Record<Tone, ToneClasses> = {
  light: {
    item: 'border-[#e7e5e4]',
    title: 'text-[#44403c]',
    meta: 'text-[#78716c]',
    body: 'text-[#57534e]',
    tag: 'text-[#78716c]',
  },
  dark: {
    item: 'border-[#c9a66e29] bg-[#ffffff04]',
    title: 'text-[#e0cfb0]',
    meta: 'text-[#8e9a95]',
    body: 'text-[#b2bcb5]',
    tag: 'text-[#a79d88]',
  },
}

/** 记忆条目最多渲染这么多条：档案页要能直接看完，不做分页 */
const PAGE_SIZE = 50
const TIMELINE_ITEM =
  "relative mb-5 border p-5 before:absolute before:top-6 before:-left-[29px] before:size-[7px] " +
  "before:rounded-full before:border before:border-[#e0c590] before:bg-[#9f8051] before:content-['']"

export function CharacterMemories({
  worldId,
  characterId,
  tone = 'light',
  timeline = false,
}: {
  worldId: string
  characterId: string
  tone?: Tone
  timeline?: boolean
}) {
  const [memories, setMemories] = useState<CharacterMemory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [memoryType, setMemoryType] = useState('')
  const style = TONE[tone]

  useEffect(() => {
    let active = true
    memoryApi
      .listByWorld(worldId, { characterId, limit: PAGE_SIZE })
      .then((data) => {
        if (active) setMemories(data)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : '记忆读取失败')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [worldId, characterId, attempt])

  if (loading) {
    return (
      <p role="status" className={style.meta}>
        正在读取记忆…
      </p>
    )
  }

  if (error) {
    return (
      <div role="alert" className={style.meta}>
        <p>{error}</p>
        <Button
          variant="ghost"
          onClick={() => {
            setError(null)
            setLoading(true)
            setAttempt((value) => value + 1)
          }}
        >
          重试
        </Button>
      </div>
    )
  }

  if (memories.length === 0) {
    return <p className={style.meta}>尚无已保存的记忆。</p>
  }

  return (
    <div>
      {timeline && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#c9a66e29] pb-4">
          <p className="m-0 text-xs tracking-[2px] text-[#a79d88]">记忆留痕 · 最近 {memories.length} 条</p>
          <Select tone={tone} aria-label="记忆类型" unstyled value={memoryType}
            onChange={(event) => setMemoryType(event.target.value)}
            className="min-h-9! min-w-[140px] rounded border border-[#c9a66e38] bg-[#0d1c21] px-3 text-xs text-[#d3c29f]"
            options={[{ value: '', label: '全部记忆' }, ...Object.entries(MEMORY_TYPE_LABEL).map(([value, label]) => ({ value, label }))]} />
        </div>
      )}
      {timeline && memoryType && !memories.some((memory) => memory.memory_type === memoryType) && (
        <p className={style.meta}>尚无此类已保存的记忆。</p>
      )}
      <ul className={timeline ? 'my-0 ml-2 list-none border-l border-[#c9a66e50] p-0 pl-6' : 'm-0 list-none p-0'}>
      {memories.filter((memory) => !timeline || !memoryType || memory.memory_type === memoryType).map((memory) => (
        <li key={memory.id} className={`${timeline ? TIMELINE_ITEM : 'my-2.5 p-3'} rounded ${style.item}`}>
          <div className="flex flex-wrap justify-between gap-3">
            <strong className={`font-normal ${style.title}`}>
              {MEMORY_TYPE_LABEL[memory.memory_type] ?? memory.memory_type}
            </strong>
            <span className={style.meta}>重要度 {memory.importance}</span>
          </div>
          <p className={`my-3 whitespace-pre-wrap ${style.body}`}>{memory.content}</p>
          {memory.emotion_tag.length > 0 && (
            <small className={style.tag}>{memory.emotion_tag.join(' · ')}</small>
          )}
          {timeline && (
            <time dateTime={memory.created_at} className={`mt-3 block text-[10px] ${style.meta}`}>
              {Number.isNaN(Date.parse(memory.created_at)) ? '记录时间未明' : new Date(memory.created_at).toLocaleString('zh-CN')}
            </time>
          )}
        </li>
      ))}
      </ul>
    </div>
  )
}
