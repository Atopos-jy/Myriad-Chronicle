import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { memoryApi } from '@/services/memory'
import { MEMORY_TYPE_LABEL, type CharacterMemory } from '@/types/domain'

export function CharacterMemories({ worldId, characterId }: { worldId: string; characterId: string }) {
  const [memories, setMemories] = useState<CharacterMemory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    memoryApi.listByWorld(worldId, { characterId }).then((data) => {
      if (active) setMemories(data)
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : '记忆读取失败')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [worldId, characterId, attempt])

  if (loading) return <p role="status">正在读取记忆…</p>
  if (error) return <div role="alert"><p>{error}</p><Button variant="ghost" onClick={() => {
    setError(null); setLoading(true); setAttempt((value) => value + 1)
  }}>重试</Button></div>
  if (memories.length === 0) return <p>尚无已保存的记忆。</p>
  return <ul className="m-0 list-none p-0">{memories.map((memory) => <li className="my-2.5 rounded border border-[#e7e5e4] p-3" key={memory.id}>
    <div className="flex flex-wrap justify-between gap-3"><strong className="font-medium text-[#44403c]">{MEMORY_TYPE_LABEL[memory.memory_type] ?? memory.memory_type}</strong><span>重要度 {memory.importance}</span></div>
    <p className="my-3 whitespace-pre-wrap">{memory.content}</p>{memory.emotion_tag.length > 0 && <small>{memory.emotion_tag.join(' · ')}</small>}
  </li>)}</ul>
}
