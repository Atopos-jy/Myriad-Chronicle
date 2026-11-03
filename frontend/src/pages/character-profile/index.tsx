/**
 * 完整人物档案：从众生谱抽屉里的快览进入，支持直达与刷新。
 *
 * 设计文档 5.5 —— 快速查看留在抽屉，完整档案走独立路由；
 * 记忆是档案内的一个 Tab，不另设世界一级记忆页。
 */

import { BookUser } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { CharacterFormDialog } from '@/components/character/CharacterFormDialog'
import { CharacterMemories } from '@/components/character/CharacterMemories'
import { PageContainer } from '@/components/ui/PageContainer'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { CREATOR_EMPTY, CREATOR_OUTLINE_BUTTON } from '@/constants/creator-theme'
import { useWorldWorkspace } from '@/layouts/world-workspace-context'

import { ArchiveHeader } from './components/ArchiveHeader'
import { ArchiveOverview } from './components/ArchiveOverview'
import { ArchiveProfile } from './components/ArchiveProfile'
import { ArchiveRelations } from './components/ArchiveRelations'

/** Tabs 原语沿用 stone 配色，墨色页用 ! 覆盖，避免依赖工具类生成顺序 */
const TABS_LIST = 'flex-wrap border-[#c9a66e38]!'

const TABS_TRIGGER =
  'text-[#9ba5a4]! hover:text-[#e0cfb0]! ' +
  'data-[state=active]:border-[#d9b783]! data-[state=active]:text-[#eadbc2]! ' +
  'focus-visible:ring-0!'

const BACK_LINK =
  'inline-flex items-center gap-2 text-xs text-[#b8b6ac] transition hover:text-[#e0cfb0]'

export function CharacterProfilePage() {
  const { characterId } = useParams<{ characterId: string }>()
  const { world, characters, relationships, events, loading, reload } = useWorldWorkspace()
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const character = characters.find((item) => item.id === characterId)
  const listPath = `/worlds/${world.id}/characters`

  const refresh = async () => {
    setError(null)
    try {
      await reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '刷新角色失败，请重试')
    }
  }

  if (!character) {
    return (
      <PageContainer className="py-9">
        <div className={CREATOR_EMPTY}>
          <BookUser size={30} aria-hidden />
          <p role={loading ? 'status' : undefined}>
            {loading ? '正在寻访此人…' : '此界并无此人，或已不在众生谱中。'}
          </p>
          {!loading && (
            <Link to={listPath} className={CREATOR_OUTLINE_BUTTON}>
              返回众生谱
            </Link>
          )}
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer className="pt-[34px] pb-[60px] text-[#e7dfcf] max-[640px]:pt-6 max-[640px]:pb-10">
      <Link to={listPath} className={BACK_LINK}>
        ← 众生谱
      </Link>

      <ArchiveHeader character={character} loading={loading} onEdit={() => setEditing(true)} onRefresh={() => void refresh()} />

      {error && (
        <p className="mb-5 border border-[#b96c5666] p-3.5 text-[13px] text-[#e8b3a2]" role="alert">
          {error}
        </p>
      )}

      <Tabs key={character.id} defaultValue="overview" className="text-[13px] leading-[1.9]">
        <TabsList className={TABS_LIST} aria-label="人物档案">
          <TabsTrigger value="overview" className={TABS_TRIGGER}>生命概览</TabsTrigger>
          <TabsTrigger value="profile" className={TABS_TRIGGER}>
            身份与人格
          </TabsTrigger>
          <TabsTrigger value="relations" className={TABS_TRIGGER}>
            关系网络
          </TabsTrigger>
          <TabsTrigger value="memories" className={TABS_TRIGGER}>
            记忆长河
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="pt-6">
          <ArchiveOverview character={character} events={events} worldId={world.id} />
        </TabsContent>

        <TabsContent value="profile" className="pt-6">
          <ArchiveProfile character={character} />
        </TabsContent>

        <TabsContent value="relations" className="pt-6">
          <ArchiveRelations
            worldId={world.id}
            character={character}
            relationships={relationships}
          />
        </TabsContent>

        <TabsContent value="memories" className="pt-6">
          <CharacterMemories worldId={world.id} characterId={character.id} tone="dark" timeline />
        </TabsContent>
      </Tabs>

      {editing && (
        <CharacterFormDialog
          open
          worldId={world.id}
          character={character}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false)
            void refresh()
          }}
        />
      )}
    </PageContainer>
  )
}

export default CharacterProfilePage
