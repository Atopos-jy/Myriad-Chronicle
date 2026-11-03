import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CharacterFormDialog } from '@/components/character/CharacterFormDialog'
import { PageContainer } from '@/components/ui/PageContainer'
import { useConfirm } from '@/hooks/useConfirm'
import { useWorldWorkspace } from '@/layouts/world-workspace-context'
import { charactersApi } from '@/services/characters'
import type { Character } from '@/types/domain'
import { CharacterCollection } from './components/CharacterCollection'
import { CharacterQuickView } from './components/CharacterQuickView'

export function WorldCharactersPage() {
  const { world, characters, loading, reload } = useWorldWorkspace()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [occupation, setOccupation] = useState('')
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const [form, setForm] = useState<{ character: Character | null } | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { confirm, confirmationDialog } = useConfirm()
  const createRequested = searchParams.get('create') === '1'
  const viewedCharacter = characters.find((character) => character.id === viewId)
  const occupations = useMemo(() => [...new Set(characters.flatMap((character) =>
    character.identity?.occupation ? [character.identity.occupation] : [],
  ))], [characters])
  const filtered = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase()
    return characters.filter((character) => {
      const text = [character.name, character.identity?.occupation, character.runtime_state?.location,
        character.identity?.public_identity].filter(Boolean).join(' ').toLocaleLowerCase()
      return (!status || character.status === status)
        && (!occupation || character.identity?.occupation === occupation)
        && (!keyword || text.includes(keyword))
    })
  }, [characters, query, status, occupation])

  const closeForm = () => {
    setForm(null)
    if (searchParams.has('create')) {
      const next = new URLSearchParams(searchParams)
      next.delete('create')
      setSearchParams(next, { replace: true })
    }
  }
  const refresh = async () => {
    try {
      await reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '刷新角色失败，请重试')
    }
  }
  const remove = async (character: Character) => {
    if (deletingId || !await confirm(`确定删除角色「${character.name}」吗？此操作不可撤销。`)) return
    setDeletingId(character.id)
    setError(null)
    try {
      await charactersApi.remove(character.id)
      if (viewId === character.id) setViewId(null)
      await refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '删除角色失败，请重试')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <PageContainer className="pt-[34px] pb-[60px] text-[#e7dfcf] max-[640px]:pt-6 max-[640px]:pb-10">
      <CharacterCollection worldId={world.id} characters={filtered} total={characters.length} loading={loading}
        occupation={occupation} occupations={occupations} layout={layout}
        onOccupation={setOccupation} onLayout={setLayout}
        query={query} status={status} deletingId={deletingId} error={error}
        onQuery={setQuery} onStatus={setStatus} onCreate={() => setForm({ character: null })}
        onView={(character) => setViewId(character.id)} onEdit={(character) => setForm({ character })}
        onDelete={(character) => void remove(character)} onRefresh={() => void refresh()} />
      {(form || createRequested) && <CharacterFormDialog key={form?.character?.id ?? 'new'}
        open worldId={world.id} character={form?.character ?? null} onClose={closeForm}
        onSaved={() => { setError(null); void refresh() }} />}
      {viewedCharacter && <CharacterQuickView key={viewedCharacter.id} worldId={world.id}
        character={viewedCharacter} onClose={() => setViewId(null)}
        onEdit={() => { setForm({ character: viewedCharacter }); setViewId(null) }} />}
      {confirmationDialog}
    </PageContainer>
  )
}

export default WorldCharactersPage
