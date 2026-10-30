import { ArrowUpRight, Clock3, MoreHorizontal, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { CREATOR_DELETE_LINK } from '@/constants/creator-theme'
import { genreLabel, worldScenery } from '@/constants/world'
import type { WorldListItem } from '@/types/domain'

interface Props {
  world: WorldListItem
  onDelete: (world: WorldListItem) => void
}

/** 造境首页的世界卡片：封面 + 简介 + 角色数与更新时间 */
export function CreatorWorldCard({ world, onDelete }: Props) {
  const date = new Date(world.updated_at)

  return (
    <article className="overflow-hidden rounded-[5px] border border-[#a78b6047] bg-[linear-gradient(145deg,#152125,#0e171c)] transition-[border-color,transform] duration-[180ms] hover:-translate-y-[3px] hover:border-[#ccaa72] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Link
        to={`/worlds/${world.id}`}
        className="group relative block h-[205px] overflow-hidden bg-[#17242b] after:absolute after:inset-0 after:bg-[linear-gradient(0deg,#101a1e,transparent_65%)] max-[760px]:h-[220px]"
        aria-label={`进入${world.name}观天台`}
      >
        <img
          src={worldScenery(world.genre)}
          alt={`${genreLabel(world.genre)}世界意象封面`}
          loading="lazy"
          className="size-full object-cover transition-transform duration-[400ms] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span className="absolute top-3.5 left-3.5 z-1 rounded-[2px] border border-[#d6b7875c] bg-[#11191cc4] px-2.5 py-1 text-[10px] tracking-[2px] text-[#e4d0ac]">
          {genreLabel(world.genre)}
        </span>
        <span className="absolute right-3.5 bottom-[15px] z-1 flex items-center gap-2 text-[11px] text-[#f0dfbf]">
          俯瞰此间天地 <ArrowUpRight size={16} aria-hidden />
        </span>
      </Link>

      <div className="px-5 pt-1">
        <div className="flex items-center justify-between gap-2">
          <Link to={`/worlds/${world.id}`}>
            <h3 className="m-0 text-[23px] font-medium tracking-[3px] max-[760px]:text-[22px]">
              {world.name}
            </h3>
          </Link>
          <span className="relative pl-[11px] text-[10px] text-[#b7c1b5] before:absolute before:top-[5px] before:left-0 before:size-1 before:rounded-full before:bg-[#879a85] before:content-['']">
            静候观照
          </span>
        </div>

        <p className="my-3 line-clamp-2 h-[46px] text-xs leading-[1.9] text-[#aab1ad]">
          {world.description || '天地初开，山河无言，等待你写下最初的规则。'}
        </p>

        <div className="flex items-center gap-[18px] pt-1.5 pb-4 text-[10px] text-[#9ca7a4] [&>span]:inline-flex [&>span]:items-center [&>span]:gap-1.5">
          <span>
            <Users size={14} aria-hidden /> {world.character_count} 位众生
          </span>
          <span>
            <Clock3 size={13} aria-hidden />{' '}
            {Number.isNaN(date.getTime()) ? '时间未记录' : date.toLocaleDateString('zh-CN')} 更新
          </span>
        </div>

        <div className="flex items-center gap-3 border-t border-[#b49a6a24] py-[13px] text-[11px] text-[#d7bc90] [&>a]:inline-flex [&>a]:items-center [&>a]:gap-2">
          <Link to={`/worlds/${world.id}`}>
            进入观天台 <ArrowUpRight size={15} aria-hidden />
          </Link>
          <Link
            to={`/worlds/${world.id}/settings`}
            className="ml-auto text-[#a9b0aa]"
            aria-label={`管理${world.name}`}
          >
            <MoreHorizontal size={19} aria-hidden /> 设定
          </Link>
          <Button
            variant="plain"
            className={CREATOR_DELETE_LINK}
            onClick={() => onDelete(world)}
            aria-label={`删除世界${world.name}`}
          >
            删除
          </Button>
        </div>
      </div>
    </article>
  )
}

