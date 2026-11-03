/** 人物关系：以当前角色为视角，拆成「他影响谁」与「谁影响他」两栏。 */

import { Link } from 'react-router-dom'

import type { Character, Relationship } from '@/types/domain'
import { ArchiveRelationshipMap } from './ArchiveRelationshipMap'

const GROUP_TITLE =
  'mb-3 text-[11px] tracking-[2px] text-[#8e9a95]'

const ENTRY =
  'flex items-start gap-3 rounded-[3px] border border-[#c9a66e29] bg-[#ffffff04] p-3.5 ' +
  'transition hover:border-[#c9a66e]'

const NAME = 'text-[13px] tracking-[1px] text-[#e0cfb0]'

const SUMMARY = 'mt-1 mb-0 text-[11px] leading-[1.8] text-[#8e9a95] wrap-anywhere'

const METRIC = 'shrink-0 text-[10px] text-[#a79d88]'

interface Props {
  worldId: string
  character: Character
  relationships: Relationship[]
}

function Entry({
  worldId,
  relationship,
  otherName,
  otherId,
}: {
  worldId: string
  relationship: Relationship
  otherName: string
  otherId: string
}) {
  return (
    <Link to={`/worlds/${worldId}/characters/${otherId}`} className={ENTRY}>
      <div className="min-w-0 flex-1">
        <p className={NAME}>
          {otherName}
          <span className="ml-2 text-[11px] text-[#a79d88]">{relationship.type || '关系未记'}</span>
        </p>
        <p className={SUMMARY}>{relationship.summary || '尚未留下关系的记述。'}</p>
      </div>
      <span className={METRIC}>
        信任 {relationship.trust}
        <br />
        亲密 {relationship.intimacy}
      </span>
    </Link>
  )
}

export function ArchiveRelations({ worldId, character, relationships }: Props) {
  const owned = relationships.filter((item) => item.from_character_id === character.id)
  const received = relationships.filter((item) => item.to_character_id === character.id)

  if (!owned.length && !received.length) {
    return <p className="text-[13px] text-[#8e9a95]">此人与诸生尚无已记载的纠葛。</p>
  }

  return (
    <div className="space-y-6">
      <ArchiveRelationshipMap worldId={worldId} character={character} relationships={[...owned, ...received]} />
      {owned.length > 0 && (
        <section>
          <h3 className={GROUP_TITLE}>他看待他人</h3>
          <div className="space-y-2">
            {owned.map((item) => (
              <Entry
                key={item.id}
                worldId={worldId}
                relationship={item}
                otherName={item.to_character_name}
                otherId={item.to_character_id}
              />
            ))}
          </div>
        </section>
      )}

      {received.length > 0 && (
        <section>
          <h3 className={GROUP_TITLE}>他人看待他</h3>
          <div className="space-y-2">
            {received.map((item) => (
              <Entry
                key={item.id}
                worldId={worldId}
                relationship={item}
                otherName={item.from_character_name}
                otherId={item.from_character_id}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
