/**
 * 完整人物档案：从众生谱抽屉里的快览进入，支持直达与刷新。
 *
 * 设计文档 5.5 —— 快速查看留在抽屉，完整档案走独立路由；
 * 记忆是档案内的一个 Tab，不另设世界一级记忆页。
 */

import { BookUser, Pencil, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { CharacterFormDialog } from '@/components/character/CharacterFormDialog'
import { CharacterMemories } from '@/components/character/CharacterMemories'
import { Button } from '@/components/ui/Button'
import { PageContainer } from '@/components/ui/PageContainer'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { CREATOR_EMPTY, CREATOR_EYEBROW, CREATOR_OUTLINE_BUTTON } from '@/constants/creator-theme'
import { useWorldWorkspace } from '@/layouts/world-workspace-context'
import { CHARACTER_STATUS_LABEL } from '@/types/domain'

import { ArchiveProfile } from './components/ArchiveProfile'
import { ArchiveRelations } from './components/ArchiveRelations'

/** Tabs 原语沿用 stone 配色，墨色页用 ! 覆盖，避免依赖工具类生成顺序 */
const TABS_LIST = 'border-[#c9a66e38]!'

const TABS_TRIGGER =
  'text-[#9ba5a4]! hover:text-[#e0cfb0]! ' +
  'data-[state=active]:border-[#d9b783]! data-[state=active]:text-[#eadbc2]! ' +
  'focus-visible:ring-0!'

const BACK_LINK =
  'inline-flex items-center gap-2 text-xs text-[#b8b6ac] transition hover:text-[#e0cfb0]'

export function CharacterProfilePage() {
  const { characterId } = useParams<{ characterId: string }>()
  const { world, characters, relationships, loading, reload } = useWorldWorkspace()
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

      <header className="mt-5 mb-7 flex items-start justify-between gap-5 border-b border-[#c9a66e38] pb-[22px] max-[640px]:flex-wrap">
        <div className="flex min-w-0 items-center gap-4">
          <span
            className="grid size-[58px] shrink-0 place-items-center rounded border border-[#b5966150] bg-[#c9a16e0a] text-2xl text-[#d9b783]"
            aria-hidden
          >
            {character.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className={CREATOR_EYEBROW}>
              <BookUser size={14} /> CHARACTER ARCHIVE
            </p>
            <h1 className="mt-2 mb-0 text-[30px] font-medium tracking-[5px] wrap-anywhere max-[640px]:text-[26px]">
              {character.name}
            </h1>
            <p className="mt-1.5 mb-0 text-[11px] text-[#9ba5a4]">
              {CHARACTER_STATUS_LABEL[character.status] ?? character.status} ·{' '}
              {character.identity?.occupation || '身份未记载'} ·{' '}
              {character.runtime_state?.location || '所在地未记载'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} onClick={() => setEditing(true)}>
            <Pencil size={14} aria-hidden /> 编辑
          </Button>
          <Button
            variant="plain"
            className={CREATOR_OUTLINE_BUTTON}
            aria-label="刷新人物档案"
            disabled={loading}
            onClick={() => void refresh()}
          >
            <RefreshCw size={14} aria-hidden />
          </Button>
        </div>
      </header>

      {error && (
        <p className="mb-5 border border-[#b96c5666] p-3.5 text-[13px] text-[#e8b3a2]" role="alert">
          {error}
        </p>
      )}

      <Tabs defaultValue="profile" className="text-[13px] leading-[1.9]">
        <TabsList className={TABS_LIST} aria-label="人物档案">
          <TabsTrigger value="profile" className={TABS_TRIGGER}>
            档案
          </TabsTrigger>
          <TabsTrigger value="relations" className={TABS_TRIGGER}>
            关系
          </TabsTrigger>
          <TabsTrigger value="memories" className={TABS_TRIGGER}>
            记忆
          </TabsTrigger>
        </TabsList>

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
          <CharacterMemories worldId={world.id} characterId={character.id} tone="dark" />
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
