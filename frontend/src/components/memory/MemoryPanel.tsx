/** 记忆面板：筛选栏 + 记忆列表。数据与请求由页面负责，这里只管展示与回调。 */

import { useState } from 'react'

import { Button } from '../ui/Button'
import { Empty, Loading } from '../ui/Feedback'
import type { MemoryQuery } from '../../services/memory'
import {
  MEMORY_TYPE_LABEL,
  type Character,
  type CharacterMemory,
} from '../../types/domain'

/** 记忆类型 → 标签配色：核心事实最醒目。 */
const TYPE_CLASS: Record<string, string> = {
  core_fact: 'bg-amber-50 text-amber-800 border-amber-200',
  long_term: 'bg-stone-100 text-stone-700 border-stone-200',
  short_term: 'bg-sky-50 text-sky-700 border-sky-200',
}

interface Props {
  characters: Character[]
  memories: CharacterMemory[]
  query: MemoryQuery
  onQueryChange: (query: MemoryQuery) => void
  onCreate: () => void
  onDelete: (memory: CharacterMemory) => void
  loading: boolean
}

export function MemoryPanel({
  characters,
  memories,
  query,
  onQueryChange,
  onCreate,
  onDelete,
  loading,
}: Props) {
  const [draftKeyword, setDraftKeyword] = useState(query.q ?? '')

  const nameOf = (characterId: string) =>
    characters.find((c) => c.id === characterId)?.name ?? '未知角色'

  const submitKeyword = () => onQueryChange({ ...query, q: draftKeyword.trim() || undefined })

  return (
    <div>
      {/* 筛选栏 */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="text-xs text-stone-500">
          角色
          <select
            value={query.characterId ?? ''}
            onChange={(e) =>
              onQueryChange({ ...query, characterId: e.target.value || undefined })
            }
            className="mt-1 block rounded border border-stone-300 bg-white px-2 py-1.5 text-sm text-stone-800 focus:border-stone-500 focus:outline-none"
          >
            <option value="">全部角色</option>
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs text-stone-500">
          类型
          <select
            value={query.memoryType ?? ''}
            onChange={(e) =>
              onQueryChange({ ...query, memoryType: e.target.value || undefined })
            }
            className="mt-1 block rounded border border-stone-300 bg-white px-2 py-1.5 text-sm text-stone-800 focus:border-stone-500 focus:outline-none"
          >
            <option value="">全部类型</option>
            {Object.entries(MEMORY_TYPE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="min-w-48 flex-1 text-xs text-stone-500">
          关键词
          <input
            value={draftKeyword}
            onChange={(e) => setDraftKeyword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitKeyword()
            }}
            onBlur={submitKeyword}
            placeholder="搜索记忆内容，回车确认"
            className="mt-1 block w-full rounded border border-stone-300 bg-white px-2 py-1.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-stone-500 focus:outline-none"
          />
        </label>

        <Button onClick={onCreate}>新增记忆</Button>
      </div>

      {loading ? (
        <Loading text="正在检索记忆…" />
      ) : memories.length === 0 ? (
        <Empty
          title="没有匹配的记忆"
          hint="记忆由角色经历沉淀而来，也可以手动补录"
          action={<Button onClick={onCreate}>新增记忆</Button>}
        />
      ) : (
        <ul className="space-y-3">
          {memories.map((memory) => (
            <li
              key={memory.id}
              className="group rounded-lg border border-stone-200 bg-white p-4 transition hover:border-stone-400"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] ${
                        TYPE_CLASS[memory.memory_type] ?? 'border-stone-200 bg-stone-100 text-stone-600'
                      }`}
                    >
                      {MEMORY_TYPE_LABEL[memory.memory_type] ?? memory.memory_type}
                    </span>
                    <span className="text-[11px] text-stone-500">
                      {nameOf(memory.character_id)}
                    </span>
                    {memory.emotion_tag.length > 0 && (
                      <span className="text-[11px] text-stone-400">
                        {memory.emotion_tag.join(' · ')}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-6 text-stone-700">{memory.content}</p>
                </div>

                <div className="flex shrink-0 items-start gap-3">
                  <div className="w-20 text-right">
                    <div className="text-[11px] text-stone-400">重要度 {memory.importance}</div>
                    <div className="mt-1 h-1 w-full rounded bg-stone-200">
                      <div
                        className="h-1 rounded bg-stone-500"
                        style={{ width: `${Math.min(100, memory.importance)}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(memory)}
                    className="text-xs text-stone-400 opacity-0 transition group-hover:opacity-100 hover:text-red-600"
                  >
                    删除
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
