/** 编辑推荐位：按题材直达筛选，内容运营位后续接入后端。 */

import { Link } from 'react-router-dom'

import { WORLD_COLLECTIONS } from '@/constants/world'

export function CollectionRail() {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-baseline gap-3">
        <h2 className="ink-title text-xl font-semibold tracking-wider">编辑推荐</h2>
        <span className="text-xs text-[var(--ink-400)]">按题材直达，内容运营位后续接入</span>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {WORLD_COLLECTIONS.map((item) => (
          <Link
            key={item.genre}
            to={`/worlds?genre=${item.genre}`}
            className="world-card group relative flex h-28 items-end overflow-hidden rounded-lg"
          >
            <div className="absolute inset-0" style={{ background: item.cover }} />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(30,25,18,0.55),transparent_70%)]" />
            <div className="relative p-4">
              <p className="text-sm font-medium text-white">{item.title}</p>
              <p className="mt-0.5 text-[11px] text-white/70">{item.hint}</p>
            </div>
            <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full border border-white/40 text-white/80 transition group-hover:border-white/70">
              →
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
