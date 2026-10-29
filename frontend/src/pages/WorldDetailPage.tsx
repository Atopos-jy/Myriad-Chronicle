/** 世界详情页：世界设定概览 + 角色管理 + 人物关系图 + 记忆。 */

import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { CharacterActDialog } from '../components/character/CharacterActDialog'
import { CharacterCard } from '../components/character/CharacterCard'
import { CharacterFormDialog } from '../components/character/CharacterFormDialog'
import { MemoryDialog } from '../components/memory/MemoryDialog'
import { MemoryPanel } from '../components/memory/MemoryPanel'
import { RelationshipDialog } from '../components/relationship/RelationshipDialog'
import { RelationshipGraph } from '../components/relationship/RelationshipGraph'
import { Button } from '../components/ui/Button'
import { Empty, ErrorBar, Loading } from '../components/ui/Feedback'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs'
import { useConfirm } from '@/hooks/useConfirm'
import { charactersApi } from '../services/characters'
import { memoryApi, type MemoryQuery } from '../services/memory'
import { relationshipsApi } from '../services/relationships'
import { worldsApi } from '../services/worlds'
import {
  GENRE_LABEL,
  type Character,
  type CharacterMemory,
  type Relationship,
  type World,
} from '../types/domain'

type Tab = 'characters' | 'relations' | 'memories'

const RULE_LABEL: Record<string, string> = {
  death_rule: '死亡规则',
  magic_rule: '力量规则',
  social_rule: '社会规则',
}

/** 世界设定摘要：把结构化 setting 拼成一行可读文本。 */
function summarizeSetting(world: World): string {
  const { setting } = world
  const parts: string[] = []
  if (setting.era) parts.push(setting.era)
  if (setting.culture) parts.push(setting.culture)
  if (setting.technology_level) parts.push(setting.technology_level)
  const power = setting.power_system
  if (power && typeof power.type === 'string' && power.type) {
    parts.push(power.level ? `${power.type} · ${power.level} 境` : power.type)
  }
  if (setting.geography?.length) parts.push(setting.geography.join(' / '))
  return parts.join(' · ')
}

export function WorldDetailPage() {
  const { confirm, confirmationDialog } = useConfirm()
  const { worldId } = useParams<{ worldId: string }>()

  const [world, setWorld] = useState<World | null>(null)
  const [characters, setCharacters] = useState<Character[]>([])
  const [relationships, setRelationships] = useState<Relationship[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('characters')

  const [memories, setMemories] = useState<CharacterMemory[]>([])
  const [memoryQuery, setMemoryQuery] = useState<MemoryQuery>({})
  const [memoryLoading, setMemoryLoading] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Character | null>(null)
  const [relationOpen, setRelationOpen] = useState(false)
  const [memoryOpen, setMemoryOpen] = useState(false)

  // 角色行动：actOpen 控制弹窗，actingCharacter 提供 characterId/Name
  const [actOpen, setActOpen] = useState(false)
  const [actingCharacter, setActingCharacter] = useState<Character | null>(null)

  const load = useCallback(async () => {
    if (!worldId) return
    setLoading(true)
    setError(null)
    try {
      const [w, cs, rs] = await Promise.all([
        worldsApi.get(worldId),
        charactersApi.listByWorld(worldId),
        relationshipsApi.listByWorld(worldId),
      ])
      setWorld(w)
      setCharacters(cs)
      setRelationships(rs)
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载世界详情失败')
    } finally {
      setLoading(false)
    }
  }, [worldId])

  useEffect(() => {
    void load()
  }, [load])

  // 记忆依赖筛选条件，单独加载；只在切到该 tab 时才请求
  const loadMemories = useCallback(async () => {
    if (!worldId) return
    setMemoryLoading(true)
    try {
      setMemories(await memoryApi.listByWorld(worldId, memoryQuery))
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载记忆失败')
    } finally {
      setMemoryLoading(false)
    }
  }, [worldId, memoryQuery])

  useEffect(() => {
    if (tab !== 'memories') return
    void loadMemories()
  }, [tab, loadMemories])

  const handleDeleteCharacter = async (character: Character) => {
    if (!(await confirm(`确定删除角色「${character.name}」？`))) return
    try {
      await charactersApi.remove(character.id)
      setCharacters((prev) => prev.filter((c) => c.id !== character.id))
      // 关系依赖角色存在，重新拉一次避免出现悬空边
      if (worldId) setRelationships(await relationshipsApi.listByWorld(worldId))
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败')
    }
  }

  const handleDeleteRelationship = async (rel: Relationship) => {
    if (!(await confirm('确定删除这条关系？'))) return
    try {
      await relationshipsApi.remove(rel.id)
      setRelationships((prev) => prev.filter((r) => r.id !== rel.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败')
    }
  }

  const handleDeleteMemory = async (memory: CharacterMemory) => {
    if (!(await confirm('确定删除这条记忆？'))) return
    try {
      await memoryApi.remove(memory.id)
      setMemories((prev) => prev.filter((m) => m.id !== memory.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败')
    }
  }

  const upsertCharacter = (saved: Character) =>
    setCharacters((prev) => {
      const index = prev.findIndex((c) => c.id === saved.id)
      return index === -1 ? [...prev, saved] : prev.map((c) => (c.id === saved.id ? saved : c))
    })

  if (loading) {
    return (
      <div className="px-8 py-10">
        <Loading text="正在载入世界…" />
      </div>
    )
  }

  if (error && !world) {
    return (
      <div className="mx-auto max-w-4xl px-8 py-10">
        <ErrorBar message={error} onRetry={() => void load()} />
        <Link to="/worlds" className="mt-4 inline-block text-sm text-stone-500 hover:text-stone-900">
          ← 返回世界列表
        </Link>
      </div>
    )
  }

  if (!world) return null

  const settingLine = summarizeSetting(world)

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <Link to="/worlds" className="text-xs text-stone-500 hover:text-stone-900">
        ← 世界列表
      </Link>

      <header className="mt-3 border-b border-stone-300 pb-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl tracking-widest text-stone-900">{world.name}</h2>
            {settingLine && <p className="mt-1 text-sm text-stone-500">{settingLine}</p>}
          </div>
          <span className="shrink-0 rounded bg-stone-100 px-2 py-1 text-xs text-stone-500">
            {GENRE_LABEL[world.genre] ?? world.genre}
          </span>
        </div>
        {world.description && (
          <p className="mt-3 text-sm leading-6 text-stone-600">{world.description}</p>
        )}
        {Object.keys(world.rules).length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {Object.entries(world.rules).map(([key, value]) => (
              <span
                key={key}
                className="rounded border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] text-stone-600"
              >
                {RULE_LABEL[key] ?? key}：{value}
              </span>
            ))}
          </div>
        )}
      </header>

      {error && (
        <div className="mt-6">
          <ErrorBar message={error} onRetry={() => void load()} />
        </div>
      )}

      <Tabs
        value={tab}
        onValueChange={(next) => setTab(next as Tab)}
        className="mt-6"
      >
        <TabsList>
          {(
            [
              ['characters', `角色 ${characters.length}`],
              ['relations', `关系图 ${relationships.length}`],
              // 记忆是懒加载的，标签上不显示数量以免误导
              ['memories', '记忆'],
            ] as Array<[Tab, string]>
          ).map(([value, label]) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={tab} className="mt-6">
        {tab === 'characters' ? (
          <>
            <div className="mb-4 flex justify-end">
              <Button
                onClick={() => {
                  setEditing(null)
                  setFormOpen(true)
                }}
              >
                新建角色
              </Button>
            </div>

            {characters.length === 0 ? (
              <Empty
                title="这个世界还没有角色"
                hint="创建第一个 AI NPC，赋予他身份、人格与目标"
                action={
                  <Button
                    onClick={() => {
                      setEditing(null)
                      setFormOpen(true)
                    }}
                  >
                    新建角色
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {characters.map((character) => (
                  <CharacterCard
                    key={character.id}
                    character={character}
                    onEdit={(c) => {
                      setEditing(c)
                      setFormOpen(true)
                    }}
                    onDelete={(c) => void handleDeleteCharacter(c)}
                    onAct={(c) => {
                      setActingCharacter(c)
                      setActOpen(true)
                    }}
                  />
                ))}
              </div>
            )}
          </>
        ) : tab === 'relations' ? (
          <>
            <div className="mb-4 flex justify-end">
              <Button
                disabled={characters.length < 2}
                onClick={() => setRelationOpen(true)}
              >
                新建关系
              </Button>
            </div>

            {characters.length < 2 ? (
              <Empty title="至少需要两个角色才能建立关系" hint="先到「角色」标签页创建角色" />
            ) : relationships.length === 0 ? (
              <Empty
                title="尚无人物关系"
                hint="建立角色之间的信任与亲密度，关系会影响剧情走向"
                action={<Button onClick={() => setRelationOpen(true)}>新建关系</Button>}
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
                            <Button variant="plain"
                              type="button"
                              onClick={() => void handleDeleteRelationship(rel)}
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
        ) : characters.length === 0 ? (
          <Empty title="还没有角色可以承载记忆" hint="先到「角色」标签页创建角色" />
        ) : (
          <MemoryPanel
            characters={characters}
            memories={memories}
            query={memoryQuery}
            onQueryChange={setMemoryQuery}
            onCreate={() => setMemoryOpen(true)}
            onDelete={(m) => void handleDeleteMemory(m)}
            loading={memoryLoading}
          />
        )}
        </TabsContent>
      </Tabs>

      {confirmationDialog}
      {worldId && formOpen && (
        <CharacterFormDialog
          key={editing?.id ?? 'new'}
          open={formOpen}
          worldId={worldId}
          character={editing}
          onClose={() => {
            setFormOpen(false)
            setEditing(null)
          }}
          onSaved={upsertCharacter}
        />
      )}

      <RelationshipDialog
        open={relationOpen}
        characters={characters}
        defaultFromId={characters[0]?.id}
        onClose={() => setRelationOpen(false)}
        onCreated={(rel) => setRelationships((prev) => [...prev, rel])}
      />

      <MemoryDialog
        open={memoryOpen}
        characters={characters}
        defaultCharacterId={memoryQuery.characterId}
        onClose={() => setMemoryOpen(false)}
        // 重新拉取而非本地插入：后端按重要度排序，本地插入会打乱顺序
        onCreated={() => void loadMemories()}
      />

      {actingCharacter && (
        <CharacterActDialog
          open={actOpen}
          characterId={actingCharacter.id}
          characterName={actingCharacter.name}
          onClose={() => {
            setActOpen(false)
            setActingCharacter(null)
            // 行动会改后端情绪/目标，关掉后重新拉一次，卡片才不会显示旧状态
            void load()
          }}
        />
      )}
    </div>
  )
}
