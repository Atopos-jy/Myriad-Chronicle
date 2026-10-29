/** 卡片流区块：标题行 + 加载 / 空态 / 网格三态。 */

import { Button } from '@/components/ui/Button'
import { Empty, Loading } from '@/components/ui/Feedback'
import type { WorldListItem } from '@/types/domain'

import { WorldCard } from './WorldCard'

interface WorldGridSectionProps {
  title: string
  worlds: WorldListItem[]
  loading: boolean
  /** 是否处于筛选 / 排序状态，决定空态文案与「清除筛选」入口 */
  filtering: boolean
  onCreate: () => void
  onClearFilters: () => void
  onDelete: (world: WorldListItem) => void
}

export function WorldGridSection({
  title,
  worlds,
  loading,
  filtering,
  onCreate,
  onClearFilters,
  onDelete,
}: WorldGridSectionProps) {
  return (
    <section id="world-grid" className="mt-9">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2 className="ink-title text-xl font-semibold tracking-wider">{title}</h2>
          <span className="text-xs text-[var(--ink-400)]">
            {filtering ? `筛选出 ${worlds.length} 个世界` : `共 ${worlds.length} 个世界`}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {filtering && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-xs text-[var(--ink-500)] underline-offset-4 transition hover:text-[var(--ink-900)] hover:underline"
            >
              清除筛选
            </button>
          )}
          <Button variant="ghost" onClick={onCreate}>
            新建世界
          </Button>
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : worlds.length === 0 ? (
        <Empty
          title={filtering ? '没有符合条件的世界' : '还没有世界'}
          hint={
            filtering
              ? '换个题材或清空搜索词试试'
              : '创建第一个故事世界，开始塑造其中的角色与剧情'
          }
          action={
            filtering ? (
              <Button variant="ghost" onClick={onClearFilters}>
                查看全部
              </Button>
            ) : (
              <Button onClick={onCreate}>新建世界</Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {worlds.map((world) => (
            <WorldCard key={world.id} world={world} onDelete={onDelete} />
          ))}
        </div>
      )}
    </section>
  )
}
