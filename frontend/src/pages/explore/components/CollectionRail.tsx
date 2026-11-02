/** 诸天万界题材入口，公开内容运营位后续接入。 */

import { Link } from 'react-router-dom'

import { WORLD_COLLECTIONS } from '@/constants/world'

export function CollectionRail() {
  return (
    <section id="collections" className="mt-10">
      <div className="mb-4 flex items-baseline gap-3">
        <h2 className="text-xl font-semibold tracking-[4px] text-[#eadbc2]">编辑推荐</h2>
        <span className="text-xs text-[#8e9a95]">按题材直达，内容运营位后续接入</span>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {WORLD_COLLECTIONS.map((item) => (
          <Link
            key={item.genre}
            to={`/explore?genre=${item.genre}`}
            className="group relative flex h-28 items-end overflow-hidden rounded-[4px] border border-[#c9a66e2e] transition duration-200 hover:-translate-y-[3px] hover:border-[#c9a66e] motion-reduce:hover:translate-y-0"
          >
            <div className="absolute inset-0" style={{ background: item.cover }} />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#0c1418cc,transparent_70%)]" />
            <div className="relative p-4">
              <p className="text-sm font-medium tracking-[1px] text-[#f0e6d3]">{item.title}</p>
              <p className="mt-0.5 text-[11px] text-[#f0e6d3b3]">{item.hint}</p>
            </div>
            <span className="absolute top-3 right-3 grid h-6 w-6 place-items-center rounded-full border border-[#c9a66e66] text-[#e4c697] transition group-hover:border-[#c9a66e]">
              →
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
