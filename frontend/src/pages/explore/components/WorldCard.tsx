/** 诸天万界卡片：简介、角色数与更新时间（墨色底 + 暖金描边）。 */

import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { genreCover, genreLabel } from '@/constants/world'
import type { WorldListItem } from '@/types/domain'

interface WorldCardProps {
  world: WorldListItem
  onDelete: (world: WorldListItem) => void
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('zh-CN')
}

const CARD =
  'group relative overflow-hidden rounded-[4px] border border-[#c9a66e2e] bg-[#111c21] ' +
  'transition duration-200 hover:-translate-y-[3px] hover:border-[#c9a66e] ' +
  'hover:shadow-[0_12px_28px_-18px_#000000cc] ' +
  'motion-reduce:hover:translate-y-0'

export function WorldCard({ world, onDelete }: WorldCardProps) {
  return (
    <Link to={`/worlds/${world.id}`} className={CARD}>
      {/* 封面：暂用题材渐变，接入真实封面后替换这一层背景 */}
      <div className="relative aspect-[3/4] overflow-hidden" style={{ background: genreCover(world.genre) }}>
        <div
          className="absolute inset-0 opacity-80 bg-[radial-gradient(ellipse_60%_100%_at_50%_130%,#2f2b1f33_0%,#2f2b1f1f_45%,transparent_70%)]"
          aria-hidden
        />
        <span className="absolute top-2.5 left-2.5 rounded-[2px] border border-[#c9a66e4d] bg-[#0c1418cc] px-1.5 py-0.5 text-[10px] tracking-wider text-[#dcc8a6]">
          {genreLabel(world.genre)}
        </span>
        <span className="absolute bottom-2.5 left-2.5 text-[10px] tracking-[0.18em] text-[#f0e6d3cc]">
          {world.character_count} 位角色
        </span>

        {/* 删除：保留原有能力，悬停时出现在右上角 */}
        <Button
          variant="plain"
          type="button"
          onClick={(e) => {
            // 阻止冒泡，否则会触发 Link 的跳转
            e.preventDefault()
            e.stopPropagation()
            onDelete(world)
          }}
          className="absolute top-2 right-2 hidden min-h-6! rounded-[2px] border border-[#c9a66e4d] bg-[#0c1418e6] px-1.5! py-0.5! text-[10px] text-[#b3bcb4] hover:text-[#e3a592] group-hover:block"
        >
          删除
        </Button>
      </div>

      <div className="p-3">
        <h3 className="truncate text-sm font-medium tracking-[1px] text-[#eadbc2]">{world.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-8 text-[11px] leading-4 text-[#9aa5a0]">
          {world.description || '暂无简介'}
        </p>
        <div className="mt-2 flex items-center justify-between border-t border-dashed border-[#c9a66e2e] pt-2 text-[10px] text-[#8e9a95]">
          <span>{world.character_count} 位角色</span>
          <span>{formatDate(world.updated_at)}</span>
        </div>
      </div>
    </Link>
  )
}
