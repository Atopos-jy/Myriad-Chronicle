/** 「关系图」标签页：力导向图 + 明细表。 */

import { RelationshipGraph } from '@/components/relationship/RelationshipGraph'
import { Button } from '@/components/ui/Button'
import { Empty } from '@/components/ui/Feedback'
import type { Character, Relationship } from '@/types/domain'

interface RelationshipTabProps {
  characters: Character[]
  relationships: Relationship[]
  onCreate: () => void
  onDelete: (relationship: Relationship) => void
}

export function RelationshipTab({
  characters,
  relationships,
  onCreate,
  onDelete,
}: RelationshipTabProps) {
  if (characters.length < 2) {
    return (
      <Empty title="至少需要两个角色才能建立关系" hint="先到「角色」标签页创建角色" />
    )
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={onCreate}>新建关系</Button>
      </div>

      {relationships.length === 0 ? (
        <Empty
          title="尚无人物关系"
          hint="建立角色之间的信任与亲密度，关系会影响剧情走向"
          action={<Button onClick={onCreate}>新建关系</Button>}
        />
      ) : (
        <>
          <RelationshipGraph characters={characters} relationships={relationships} />

          <div className="mt-6 overflow-hidden rounded-lg border border-stone-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-xs tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-2 text-left font-normal">主体</th>
                  <th className="px-4 py-2 text-left font-normal">对象</th>
                  <th className="px-4 py-2 text-left font-normal">类型</th>
                  <th className="px-4 py-2 text-right font-normal">信任</th>
                  <th className="px-4 py-2 text-right font-normal">亲密</th>
                  <th className="px-4 py-2 text-left font-normal">摘要</th>
                  <th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody>
                {relationships.map((rel) => (
                  <tr key={rel.id} className="border-t border-stone-100">
                    <td className="px-4 py-2 text-stone-800">{rel.from_character_name}</td>
                    <td className="px-4 py-2 text-stone-800">{rel.to_character_name}</td>
                    <td className="px-4 py-2 text-stone-600">{rel.type}</td>
                    <td
                      className={`px-4 py-2 text-right ${
                        rel.trust > 0
                          ? 'text-emerald-700'
                          : rel.trust < 0
                            ? 'text-red-600'
                            : 'text-stone-500'
                      }`}
                    >
                      {rel.trust}
                    </td>
                    <td className="px-4 py-2 text-right text-stone-500">{rel.intimacy}</td>
                    <td className="max-w-56 truncate px-4 py-2 text-stone-500">
                      {rel.summary || '—'}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <Button
                        variant="plain"
                        type="button"
                        onClick={() => onDelete(rel)}
                        className="text-xs text-stone-400 hover:text-red-600"
                      >
                        删除
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  )
}
