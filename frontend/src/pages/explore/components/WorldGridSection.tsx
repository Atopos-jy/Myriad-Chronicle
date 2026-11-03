import type { WorldListItem } from '@/types/domain'

import { ExploreEmptyState } from './ExploreEmptyState'
import { WorldCard } from './WorldCard'

interface Props {
  worlds: WorldListItem[]
  loading: boolean
  filtering: boolean
}

export function WorldGridSection({ worlds, loading, filtering }: Props) {
  return (
    <section id="world-grid" className="scroll-mt-5 pt-6" aria-labelledby="explore-worlds-title">
      <header className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <h2 id="explore-worlds-title" className="text-[25px] font-medium tracking-[3px] text-[#f0e4d0] max-sm:text-[22px]">世界预览</h2>
        <p className="border-l border-[#c9a66e38] pl-4 text-xs tracking-[1px] text-[#b1ad9d]">仅展示当前可访问的世界 · 公开发现待接入</p>
      </header>
      {loading ? (
        <p className="flex min-h-[214px] items-center justify-center rounded-[5px] border border-[#c9a66e24] text-sm tracking-[2px] text-[#b1ad9d]" role="status">正在寻访天地…</p>
      ) : (
        <>
          <div className="space-y-5">{worlds.map((world) => <WorldCard key={world.id} world={world} />)}</div>
          <ExploreEmptyState hasWorld={worlds.length > 0} filtering={filtering} />
        </>
      )}
    </section>
  )
}
