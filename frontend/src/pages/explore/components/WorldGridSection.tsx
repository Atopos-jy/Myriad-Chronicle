/** 诸天万界卡片流：标题、加载、空态与网格。发现页只读，不提供管理动作。 */

import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { Empty, Loading } from '@/components/ui/Feedback'
import { CREATOR_OUTLINE_BUTTON } from '@/constants/creator-theme'
import type { WorldListItem } from '@/types/domain'

import { WorldCard } from './WorldCard'

interface WorldGridSectionProps {
  title: string
  worlds: WorldListItem[]
  loading: boolean
  /** 是否处于筛选 / 排序状态，决定空态文案与「清除筛选」入口 */
  filtering: boolean
  onClearFilters: () => void
}

export function WorldGridSection({
  title,
  worlds,
  loading,
  filtering,
  onClearFilters,
}: WorldGridSectionProps) {
  return (
    <section id="world-grid" className="mt-2">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2 className="text-xl font-semibold tracking-[4px] text-[#eadbc2]">{title}</h2>
          <span className="text-xs text-[#8e9a95]">
            {filtering ? `筛选出 ${worlds.length} 方天地` : `可访问 ${worlds.length} 方天地`}
          </span>
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : worlds.length === 0 ? (
        <Empty
          title={filtering ? '没有符合条件的世界' : '暂无公开展示的世界'}
          hint={
            filtering
              ? '换个题材或清空搜索词试试'
              : '公开发现依赖发布与授权契约，接入前这里只呈现你可访问的世界'
          }
          action={
            filtering ? (
              <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} onClick={onClearFilters}>
                查看全部
              </Button>
            ) : (
              <Link to="/worlds" className={CREATOR_OUTLINE_BUTTON}>
                去我的世界
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {worlds.map((world) => (
            <WorldCard key={world.id} world={world} />
          ))}
        </div>
      )}
    </section>
  )
}
