/** 单个世界卡片：题材渐变封面 + 简介 + 角色数 / 更新时间，悬停时露出删除。 */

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

export function WorldCard({ world, onDelete }: WorldCardProps) {
  return (
    <Link
      to={`/worlds/${world.id}`}
      className="world-card group relative overflow-hidden rounded-lg"
    >
      {/* 封面：暂用题材渐变，接入真实封面后替换这一层背景 */}
      <div
        className="relative aspect-[3/4] overflow-hidden"
        style={{ background: genreCover(world.genre) }}
      >
        <div className="hero-ridge absolute inset-0 opacity-80" />
        <span className="absolute left-2.5 top-2.5 rounded-sm bg-[rgba(253,250,243,0.82)] px-1.5 py-0.5 text-[10px] tracking-wider text-[var(--ink-700)]">
          {genreLabel(world.genre)}
        </span>
        <span className="absolute bottom-2.5 left-2.5 text-[10px] tracking-[0.18em] text-[rgba(60,50,36,0.55)]">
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
          className="absolute right-2 top-2 hidden rounded bg-[rgba(253,250,243,0.9)] px-1.5 py-0.5 text-[10px] text-[var(--ink-500)] hover:text-red-600 group-hover:block"
        >
          删除
        </Button>
      </div>

      <div className="p-3">
        <h3 className="truncate text-sm font-medium text-[var(--ink-900)]">{world.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-8 text-[11px] leading-4 text-[var(--ink-400)]">
          {world.description || '暂无简介'}
        </p>
        <div className="mt-2 flex items-center justify-between border-t border-dashed border-[var(--ink-200)] pt-2 text-[10px] text-[var(--ink-400)]">
          <span>{world.character_count} 位角色</span>
          <span>{formatDate(world.updated_at)}</span>
        </div>
      </div>
    </Link>
  )
}
