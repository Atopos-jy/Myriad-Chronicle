/** 世界广场横幅：品牌标语 + 主行动按钮 + 两个新手引导卡。 */

import { Button } from '@/components/ui/Button'

interface DiscoveryHeroProps {
  onCreate: () => void
}

export function DiscoveryHero({ onCreate }: DiscoveryHeroProps) {
  return (
    <section className="hero-ink relative overflow-hidden rounded-xl border border-[var(--ink-200)]">
      <div className="hero-ridge pointer-events-none absolute inset-0" />

      <div className="relative grid gap-6 p-7 lg:grid-cols-[1fr_260px] lg:items-center lg:p-10">
        <div>
          <p className="text-[11px] tracking-[0.32em] text-[var(--gold)]">MYRIAD CHRONICLE</p>
          <h1 className="ink-title mt-3 text-4xl leading-[1.25] font-semibold sm:text-5xl">
            每一个世界
            <br />
            都有<span className="text-[var(--gold)]">无限可能</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-[var(--ink-500)]">
            由 AI 驱动的互动小说世界。在这里，规则由你定义，角色自主演算，
            命运在每一次选择中分岔。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              onClick={() =>
                document.getElementById('world-grid')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="!border-[var(--gold)] !bg-[var(--gold)] !text-white hover:!bg-[#9c7844]"
            >
              探索世界 →
            </Button>
            <Button variant="ghost" onClick={onCreate}>
              创建世界
            </Button>
          </div>
        </div>

        {/* 右侧两个引导卡 */}
        <div className="flex flex-col gap-3">
          {[
            { title: '新手引导', hint: '开启你的第一个世界' },
            { title: '成为创作者', hint: '创造属于你的故事宇宙' },
          ].map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={onCreate}
              className="group rounded-lg border border-[var(--ink-200)] bg-[color-mix(in_srgb,var(--paper-card)_82%,transparent)] p-3.5 text-left transition hover:border-[var(--gold-soft)]"
            >
              <p className="text-sm text-[var(--ink-900)]">{item.title}</p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-400)]">{item.hint}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
