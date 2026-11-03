import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import type { Character, Relationship } from '@/types/domain'

interface Props {
  worldId: string
  character: Character
  relationships: Relationship[]
}

export function ArchiveRelationshipMap({ worldId, character, relationships }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const others = [...new Map(relationships.map((relationship) => {
    const outgoing = relationship.from_character_id === character.id
    const id = outgoing ? relationship.to_character_id : relationship.from_character_id
    return [id, { id, name: outgoing ? relationship.to_character_name : relationship.from_character_name, relationship, outgoing }] as const
  })).values()].filter((other) => other.id !== character.id).slice(0, 8)
  const selected = others.find((other) => other.id === selectedId) ?? others[0]
  if (!selected) return null

  return (
    <section aria-label="人物关系图谱" className="mb-7 grid grid-cols-[minmax(0,1fr)_230px] overflow-hidden rounded border border-[#c9a66e30] bg-[#0b1b20] max-[900px]:grid-cols-1">
      <div className="overflow-x-auto">
        <div className="relative mx-auto h-[390px] min-w-[370px] max-w-[500px]">
          <div aria-hidden className="absolute top-1/2 left-1/2 size-72 -translate-1/2 rounded-full border border-[#c9a66e10]" />
          <div aria-hidden className="absolute top-1/2 left-1/2 size-44 -translate-1/2 rounded-full border border-[#c9a66e10]" />
          {others.map((other, index) => {
            const angle = -90 + index * 360 / others.length
            const radians = angle * Math.PI / 180
            return (
              <div key={other.id}>
                <span aria-hidden className={`absolute top-1/2 left-1/2 h-px w-36 origin-left ${selected.id === other.id ? 'bg-[#c9a66e]' : 'bg-[#c9a66e45]'}`} style={{ transform: `rotate(${angle}deg)` }} />
                <Button variant="plain" aria-label={`查看与${other.name}的关系`} aria-pressed={selected.id === other.id}
                  className="absolute top-1/2 left-1/2 flex min-h-0! w-[76px] flex-col items-center gap-2! bg-transparent text-[#cfb682] focus-visible:outline-2 focus-visible:outline-[#d9b783]"
                  style={{ transform: `translate(${Math.cos(radians) * 144}px, ${Math.sin(radians) * 144}px) translate(-50%, -50%)` }}
                  onClick={() => setSelectedId(other.id)}>
                  <span className={`grid size-12 place-items-center rounded-full border bg-[#0b1b20] text-2xl ${selected.id === other.id ? 'border-[#e3c387] ring-4 ring-[#c9a66e15]' : 'border-[#8d7852]'}`}>{other.name.slice(0, 1)}</span>
                  <span className="max-w-full truncate text-xs">{other.name}</span>
                </Button>
              </div>
            )
          })}
          <div className="absolute top-1/2 left-1/2 grid size-16 -translate-1/2 place-items-center rounded-full border border-[#ddba78] bg-[#102126] text-[28px] text-[#edcf93]" aria-label={`关系中心：${character.name}`}>{character.name.slice(0, 1)}</div>
        </div>
      </div>
      <div className="border-l border-[#c9a66e20] p-5 max-[900px]:border-t max-[900px]:border-l-0">
        <p className="mb-5 text-[10px] tracking-[2px] text-[#8f9a8f]">关系详情 · {selected.outgoing ? '他看待他人' : '他人看待他'}</p>
        <h3 className="text-lg text-[#e3c58f]">{selected.name}</h3>
        <p className="mt-2 text-xs text-[#b2a58c]">{selected.relationship.type || '关系未记'}</p>
        <dl className="my-5 grid grid-cols-2 gap-3 border-y border-[#c9a66e20] py-4 text-xs">
          <dt className="text-[#8f9a8f]">信任</dt><dd className="m-0 text-[#dbc38f]">{selected.relationship.trust}</dd>
          <dt className="text-[#8f9a8f]">亲密</dt><dd className="m-0 text-[#dbc38f]">{selected.relationship.intimacy}</dd>
        </dl>
        <p className="text-xs leading-7 text-[#aeb5a6]">{selected.relationship.summary || '尚未留下关系的记述。'}</p>
        <Link className="mt-5 inline-block text-xs text-[#d8b97e] hover:text-[#f0dbb5]" to={`/worlds/${worldId}/characters/${selected.id}`}>查看人物档案 →</Link>
        <p className="mt-5 text-[10px] leading-5 text-[#798b82]">图谱展示最多八位关联人物，完整双向记录见下方。</p>
      </div>
    </section>
  )
}
