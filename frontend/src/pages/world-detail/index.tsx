/** 世界详情页：世界设定概览 + 角色管理 + 人物关系图 + 记忆。 */

import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { CharacterActDialog } from '@/components/character/CharacterActDialog'
import { CharacterFormDialog } from '@/components/character/CharacterFormDialog'
import { MemoryDialog } from '@/components/memory/MemoryDialog'
import { MemoryPanel } from '@/components/memory/MemoryPanel'
import { RelationshipDialog } from '@/components/relationship/RelationshipDialog'
import { Empty, ErrorBar, Loading } from '@/components/ui/Feedback'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { useConfirm } from '@/hooks/useConfirm'
import { charactersApi } from '@/services/characters'
import { memoryApi, type MemoryQuery } from '@/services/memory'
import { relationshipsApi } from '@/services/relationships'
import { storyApi } from '@/services/story'
import { worldsApi } from '@/services/worlds'
import type { Chapter, Character, CharacterMemory, Relationship, World } from '@/types/domain'

import { ChapterCreateDialog } from './components/ChapterCreateDialog'
import { ChapterPlayer } from './components/ChapterPlayer'
import { CharacterTab } from './components/CharacterTab'
import { RelationshipTab } from './components/RelationshipTab'
import { StoryTab } from './components/StoryTab'
import { WorldHeader } from './components/WorldHeader'

type Tab = 'story' | 'characters' | 'relations' | 'memories'

export function WorldDetailPage() {
  const { confirm, confirmationDialog } = useConfirm()
  const { worldId } = useParams<{ worldId: string }>()

  const [world, setWorld] = useState<World | null>(null)
  const [characters, setCharacters] = useState<Character[]>([])
  const [relationships, setRelationships] = useState<Relationship[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('story')

  const [chapters, setChapters] = useState<Chapter[]>([])
  const [chapterCreateOpen, setChapterCreateOpen] = useState(false)
  const [openChapter, setOpenChapter] = useState<Chapter | null>(null)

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
      const [w, cs, rs, chs] = await Promise.all([
        worldsApi.get(worldId),
        charactersApi.listByWorld(worldId),
        relationshipsApi.listByWorld(worldId),
        storyApi.listChapters(worldId),
      ])
      setWorld(w)
      setCharacters(cs)
      setRelationships(rs)
      setChapters(chs)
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

  const openCreateCharacter = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEditCharacter = (character: Character) => {
    setEditing(character)
    setFormOpen(true)
  }

  const openAct = (character: Character) => {
    setActingCharacter(character)
    setActOpen(true)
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

  const tabs: Array<[Tab, string]> = [
    ['story', `剧情 ${chapters.length}`],
    ['characters', `角色 ${characters.length}`],
    ['relations', `关系图 ${relationships.length}`],
    // 记忆是懒加载的，标签上不显示数量以免误导
    ['memories', '记忆'],
  ]

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <Link to="/worlds" className="text-xs text-stone-500 hover:text-stone-900">
        ← 世界列表
      </Link>

      <WorldHeader world={world} />

      {error && (
        <div className="mt-6">
          <ErrorBar message={error} onRetry={() => void load()} />
        </div>
      )}

      <Tabs value={tab} onValueChange={(next) => setTab(next as Tab)} className="mt-6">
        <TabsList>
          {tabs.map(([value, label]) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={tab} className="mt-6">
          {tab === 'story' ? (
            <StoryTab
              chapters={chapters}
              characterCount={characters.length}
              onCreate={() => setChapterCreateOpen(true)}
              onOpen={setOpenChapter}
            />
          ) : tab === 'characters' ? (
            <CharacterTab
              characters={characters}
              onCreate={openCreateCharacter}
              onEdit={openEditCharacter}
              onDelete={(c) => void handleDeleteCharacter(c)}
              onAct={openAct}
            />
          ) : tab === 'relations' ? (
            <RelationshipTab
              characters={characters}
              relationships={relationships}
              onCreate={() => setRelationOpen(true)}
              onDelete={(rel) => void handleDeleteRelationship(rel)}
            />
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
      {worldId && (
        <ChapterCreateDialog
          open={chapterCreateOpen}
          worldId={worldId}
          chapters={chapters}
          onClose={() => setChapterCreateOpen(false)}
          onCreated={(chapter) => setChapters((prev) => [...prev, chapter])}
        />
      )}

      {openChapter && (
        <ChapterPlayer
          chapter={openChapter}
          activeCharacters={characters.filter((c) => c.status === 'active').length}
          onClose={() => setOpenChapter(null)}
          onChanged={(chapter) => {
            // 播放器只回传当前章节；列表按 id 就地更新，避免整页重拉
            setChapters((prev) => prev.map((c) => (c.id === chapter.id ? chapter : c)))
            setOpenChapter(chapter)
          }}
        />
      )}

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
