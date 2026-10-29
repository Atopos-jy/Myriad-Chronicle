/** 「角色」标签页：角色卡网格 + 新建入口。 */

import { CharacterCard } from '@/components/character/CharacterCard'
import { Button } from '@/components/ui/Button'
import { Empty } from '@/components/ui/Feedback'
import type { Character } from '@/types/domain'

interface CharacterTabProps {
  characters: Character[]
  onCreate: () => void
  onEdit: (character: Character) => void
  onDelete: (character: Character) => void
  onAct: (character: Character) => void
}

export function CharacterTab({ characters, onCreate, onEdit, onDelete, onAct }: CharacterTabProps) {
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={onCreate}>新建角色</Button>
      </div>

      {characters.length === 0 ? (
        <Empty
          title="这个世界还没有角色"
          hint="创建第一个 AI NPC，赋予他身份、人格与目标"
          action={<Button onClick={onCreate}>新建角色</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              onEdit={onEdit}
              onDelete={onDelete}
              onAct={onAct}
            />
          ))}
        </div>
      )}
    </>
  )
}
