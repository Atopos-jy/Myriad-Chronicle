import { BookUser, Grid2X2, List, Plus, RefreshCw, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Select, TextInput } from '@/components/ui/Field'
import { CHARACTER_ACTION, CHARACTER_ART } from '@/constants/character'
import { CREATOR_GOLD_BUTTON } from '@/constants/creator-theme'
import { CHARACTER_STATUS_LABEL, type Character } from '@/types/domain'
import { CharacterCard } from './CharacterCard'

interface Props {
  worldId: string
  characters: Character[]
  total: number
  loading: boolean
  query: string
  status: string
  occupation: string
  occupations: string[]
  layout: 'grid' | 'list'
  deletingId: string | null
  error: string | null
  onQuery: (value: string) => void
  onStatus: (value: string) => void
  onOccupation: (value: string) => void
  onLayout: (value: 'grid' | 'list') => void
  onCreate: () => void
  onView: (character: Character) => void
  onEdit: (character: Character) => void
  onDelete: (character: Character) => void
  onRefresh: () => void
}

const SELECT_CLASS = 'h-10! min-w-[125px] rounded border border-[#c9a66e30] bg-[#08191e] px-3 text-xs text-[#c6baa1]'

export function CharacterCollection(props: Props) {
  const { characters, total, loading, query, status, occupation, occupations, layout, deletingId, error } = props
  return (
    <>
      <header className="relative isolate mb-7 flex min-h-[170px] items-center justify-between gap-5 overflow-hidden border-b border-[#c9a66e38] px-7 py-8 max-[640px]:flex-wrap max-[640px]:px-4">
        <img src={CHARACTER_ART} alt="" className="pointer-events-none absolute inset-0 -z-20 size-full object-cover object-right opacity-50" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#08171d] via-[#08171dbb] to-[#08171d30]" />
        <div>
          <p className="mb-2 text-[10px] tracking-[4px] text-[#a5916d]">{total} 位众生 · 人物管理</p>
          <h1 className="m-0 text-[34px] font-medium tracking-[7px] text-[#eed8aa]">众生谱</h1>
          <p className="mt-3 mb-0 text-xs tracking-[2px] text-[#a8b1a8]">观众生百态，见万象生长。</p>
        </div>
        <Button variant="plain" className={CREATOR_GOLD_BUTTON} onClick={props.onCreate}><Plus size={15} />创造角色</Button>
      </header>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex h-10 min-w-[180px] flex-1 items-center gap-2 rounded border border-[#c9a66e30] bg-[#08191e] px-3 text-[#8a968d]">
          <Search size={15} aria-hidden />
          <TextInput unstyled aria-label="搜索角色" value={query} onChange={(event) => props.onQuery(event.target.value)} placeholder="寻觅人物 · 姓名、身份、所在地" className="min-w-0 flex-1 border-0 bg-transparent text-xs text-[#ded5c0]" />
        </div>
        <Select tone="dark" unstyled aria-label="按身份筛选" className={SELECT_CLASS} value={occupation} onChange={(event) => props.onOccupation(event.target.value)} options={[{ value: '', label: '全部身份' }, ...occupations.map((value) => ({ value, label: value }))]} />
        <Select tone="dark" unstyled aria-label="按状态筛选" className={SELECT_CLASS} value={status} onChange={(event) => props.onStatus(event.target.value)} options={[{ value: '', label: '全部状态' }, ...Object.entries(CHARACTER_STATUS_LABEL).map(([value, label]) => ({ value, label }))]} />
        <div className="flex rounded border border-[#c9a66e30] p-0.5" role="group" aria-label="角色排列方式">
          <Button variant="plain" className={`${CHARACTER_ACTION} ${layout === 'grid' ? 'bg-[#c9a66e22] text-[#ead3a8]!' : ''}`} aria-label="卡片视图" aria-pressed={layout === 'grid'} onClick={() => props.onLayout('grid')}><Grid2X2 size={15} /></Button>
          <Button variant="plain" className={`${CHARACTER_ACTION} ${layout === 'list' ? 'bg-[#c9a66e22] text-[#ead3a8]!' : ''}`} aria-label="列表视图" aria-pressed={layout === 'list'} onClick={() => props.onLayout('list')}><List size={15} /></Button>
        </div>
      </div>
      <div className="mb-5 flex items-center justify-between border-b border-[#c9a66e20] pb-3 text-[11px] text-[#8d9b94]">
        <span aria-live="polite">众生名录 <span className="ml-2 text-[#c6ad80]">{characters.length}</span>{characters.length !== total && ` / ${total}`}</span>
        <Button variant="plain" className={CHARACTER_ACTION} onClick={props.onRefresh} disabled={loading}><RefreshCw size={12} />刷新</Button>
      </div>
      {error && <p className="mb-5 border border-[#b96c5666] p-3.5 text-sm text-[#e8b3a2]" role="alert">{error}</p>}
      {loading ? <p className="py-12 text-center text-sm text-[#9ba5a4]" role="status">正在读取众生档案…</p> : characters.length === 0 ? (
        <div className="flex flex-col items-center rounded border border-dashed border-[#c9a66e38] px-5 py-16 text-center text-[#b5a78f]">
          <BookUser size={30} aria-hidden /><h2 className="mt-5 text-xl font-normal tracking-[3px]">{total ? '未找到匹配的角色' : '此界众生，尚待落笔'}</h2>
          <p className="mt-2 text-xs text-[#9ba5a4]">{total ? '调整搜索词、身份或状态，再次寻访。' : '从右上方创造角色，赋予他们身份、性格与目标。'}</p>
        </div>
      ) : (
        <div className={layout === 'grid' ? 'grid grid-cols-4 gap-4 min-[1600px]:grid-cols-5 max-[1200px]:grid-cols-3 max-[900px]:grid-cols-2 max-[480px]:grid-cols-1' : 'flex flex-col gap-3'}>
          {characters.map((character) => <CharacterCard key={character.id} worldId={props.worldId} character={character} layout={layout} deletingId={deletingId} onView={props.onView} onEdit={props.onEdit} onDelete={props.onDelete} />)}
        </div>
      )}
    </>
  )
}
