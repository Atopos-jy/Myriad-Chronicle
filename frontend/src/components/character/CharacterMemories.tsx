/**
 * 角色记忆列表：档案抽屉与完整人物档案页共用。
 *
 * 两处底色不同（弹窗为浅色、档案页为墨色），用 `tone` 切换配色，
 * 与 `Select` 的 tone 约定保持一致，调用方不必各自拼样式。
 */

import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/Button'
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

export function CharacterMemories({
  worldId,
  characterId,
  tone = 'light',
}: {
  worldId: string
  characterId: string
  tone?: Tone
}) {
  const [memories, setMemories] = useState<CharacterMemory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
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
    <ul className="m-0 list-none p-0">
      {memories.map((memory) => (
        <li key={memory.id} className={`my-2.5 rounded p-3 ${style.item}`}>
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
        </li>
      ))}
    </ul>
  )
}
