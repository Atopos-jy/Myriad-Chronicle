import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { CREATOR_GOLD_BUTTON } from '@/constants/creator-theme'
import { genreLabel } from '@/constants/world'
import type { WorldListItem } from '@/types/domain'
import { EXPLORE_ART } from '../art'

interface WorldCardProps {
  world: WorldListItem
}

export function WorldCard({ world }: WorldCardProps) {
  return (
    <article className="grid overflow-hidden rounded-[5px] border border-[#c9a66e42] bg-[#ffffff02] md:min-h-[214px] md:grid-cols-[54%_1fr]">
      <div className="relative min-h-0 overflow-hidden max-md:aspect-[16/6]">
        <img src={EXPLORE_ART.world} alt="月色下的山川与楼阁，作为世界意象封面"
          width={793} height={210} loading="lazy"
          className="h-full w-full object-cover md:absolute md:inset-0" />
      </div>
      <div className="flex min-w-0 flex-col items-start justify-center px-9 py-4 max-lg:px-6 max-sm:px-5 max-sm:py-6">
        <p className="rounded-full border border-[#a98a5059] bg-[#b08b4912] px-3 py-1 text-[10px] tracking-[1px] text-[#d8b681]">
          仅本人可见 · 尚未公开
        </p>
        <h3 className="mt-2 text-[28px] leading-[1.4] tracking-[3px] text-[#f0e4d0] max-sm:text-2xl">{world.name}</h3>
        <p className="mt-1 text-xs tracking-[1px] text-[#bbae95]">{genreLabel(world.genre)}</p>
        <p className="mt-2 line-clamp-2 text-[13px] leading-[1.9] text-[#d0cbbd]">
          {world.description || '山河与众生的故事，正在等待被记述。'}
        </p>
        <Link to={`/worlds/${world.id}`} className={`${CREATOR_GOLD_BUTTON} mt-4`}>
          查看世界 <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </article>
  )
}
