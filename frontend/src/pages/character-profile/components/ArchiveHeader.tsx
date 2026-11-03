import { MapPin, Pencil, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { CHARACTER_ART } from '@/constants/character'
import { CREATOR_OUTLINE_BUTTON } from '@/constants/creator-theme'
import { CHARACTER_STATUS_LABEL, type Character } from '@/types/domain'

interface Props {
  character: Character
  loading: boolean
  onEdit: () => void
  onRefresh: () => void
}

export function ArchiveHeader({ character, loading, onEdit, onRefresh }: Props) {
  return (
    <header className="relative isolate mt-5 mb-7 overflow-hidden rounded border border-[#c9a66e30] px-7 py-8 max-[640px]:px-5">
      <img src={CHARACTER_ART} alt="" className="pointer-events-none absolute inset-0 -z-20 size-full object-cover object-right opacity-40" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#08171d] via-[#08171dcc] to-[#08171d50]" />
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex min-w-0 items-center gap-5">
          <span aria-hidden className="grid size-[88px] shrink-0 place-items-center rounded-full border border-[#cfad70] bg-[#08191dbb] text-[40px] text-[#e9ca92] max-[480px]:size-16 max-[480px]:text-3xl">{character.name.slice(0, 1)}</span>
          <div className="min-w-0">
            <p className="mb-2 text-[10px] tracking-[3px] text-[#a8987c]">众生谱 · 人物档案</p>
            <h1 className="m-0 text-[30px] font-medium tracking-[5px] text-[#eed9ae] wrap-anywhere">{character.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#b9ae94]">
              <span className="rounded-sm border border-[#c9a66e30] bg-[#c9a66e15] px-2 py-0.5">{character.identity?.occupation || '身份未记载'}</span>
              <span className="text-[#a1b194]">{CHARACTER_STATUS_LABEL[character.status] ?? character.status}</span>
              <span className="inline-flex items-center gap-1"><MapPin size={12} aria-hidden />{character.runtime_state?.location || '行踪未记载'}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} onClick={onEdit}><Pencil size={13} aria-hidden />编辑档案</Button>
          <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} aria-label="刷新人物档案" disabled={loading} onClick={onRefresh}><RefreshCw size={13} aria-hidden /></Button>
        </div>
      </div>
      <p className="mt-6 mb-0 max-w-[740px] whitespace-pre-wrap text-[13px] leading-7 text-[#b7b9a8]">{character.identity?.background || '尚未记载人物背景。'}</p>
    </header>
  )
}
