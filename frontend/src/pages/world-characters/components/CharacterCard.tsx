import { Eye, MapPin, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { CHARACTER_ACTION } from '@/constants/character'
import { CHARACTER_STATUS_LABEL, type Character } from '@/types/domain'

interface Props {
  worldId: string
  character: Character
  layout: 'grid' | 'list'
  deletingId: string | null
  onView: (character: Character) => void
  onEdit: (character: Character) => void
  onDelete: (character: Character) => void
}

export function CharacterCard({ worldId, character, layout, deletingId, onView, onEdit, onDelete }: Props) {
  const list = layout === 'list'
  return (
    <article className={`group min-w-0 rounded border border-[#c9a66e30] bg-[#10212680] transition-colors hover:border-[#b99a60] ${list ? 'flex flex-wrap items-center gap-5 px-5 py-4' : 'flex flex-col px-4 pt-7 pb-2'}`}>
      <Link to={`/worlds/${worldId}/characters/${character.id}`}
        className={`min-w-0 focus-visible:outline-2 focus-visible:outline-[#d9b783] ${list ? 'flex items-center gap-4' : 'flex flex-col items-center text-center'}`}>
        <span aria-hidden className={`grid shrink-0 place-items-center rounded-full border border-[#c5a266] bg-[#08161b] font-serif text-[#e6c58d] ring-4 ring-[#c9a66e08] ${list ? 'size-14 text-2xl' : 'size-[76px] text-[34px]'}`}>
          {character.name.slice(0, 1)}
        </span>
        <div className="min-w-0">
          <h2 className={`font-medium tracking-[3px] text-[#ecdcba] wrap-anywhere ${list ? 'text-lg' : 'mt-5 mb-2 text-xl'}`}>{character.name}</h2>
          <p className="m-0 text-[11px] text-[#a99c82]">{character.identity?.occupation || '身份未记载'}</p>
        </div>
      </Link>
      <div className={`flex flex-wrap gap-1.5 ${list ? 'max-w-[240px]' : 'mt-4 min-h-6 justify-center'}`}>
        {character.personality?.traits.slice(0, 2).map((trait, index) => (
          <span key={`${trait}-${index}`} className="rounded-sm border border-[#c9a66e20] bg-[#c9a66e0b] px-2 py-0.5 text-[10px] text-[#bcad8f] wrap-anywhere">{trait}</span>
        ))}
      </div>
      <div className={`text-[11px] text-[#8c9e98] ${list ? 'ml-auto' : 'my-4 text-center'}`}>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className={`size-1.5 rounded-full ${character.status === 'active' ? 'bg-[#8eae84]' : 'bg-[#a49c88]'}`} />{CHARACTER_STATUS_LABEL[character.status] ?? character.status}</span>
        <p className={`mb-0 flex items-center gap-1 text-[10px] text-[#738883] ${list ? 'mt-2' : 'mt-2.5 justify-center'}`}><MapPin size={11} aria-hidden />{character.runtime_state?.location || '行踪未记载'}</p>
      </div>
      <footer className={`flex items-center justify-center gap-1 ${list ? 'border-l border-[#c9a66e20] pl-3 max-[640px]:w-full max-[640px]:border-l-0 max-[640px]:pl-0' : 'mt-auto border-t border-[#c9a66e20] pt-1.5'}`}>
        <Button variant="plain" className={CHARACTER_ACTION} aria-label={`快速查看${character.name}`} onClick={() => onView(character)}><Eye size={13} />快览</Button>
        <Button variant="plain" className={CHARACTER_ACTION} aria-label={`编辑${character.name}`} onClick={() => onEdit(character)}><Pencil size={13} />编辑</Button>
        <Button variant="plain" className={`${CHARACTER_ACTION} text-[#b38e7b]!`} aria-label={`删除${character.name}`} disabled={deletingId !== null} loading={deletingId === character.id} onClick={() => onDelete(character)}><Trash2 size={13} /></Button>
      </footer>
    </article>
  )
}
