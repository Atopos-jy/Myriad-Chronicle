/** 诸天万界横幅：品牌标语与创世入口（墨色底 + 暖金）。 */

import { Button } from '@/components/ui/Button'
import { CREATOR_GOLD_BUTTON, CREATOR_OUTLINE_BUTTON } from '@/constants/creator-theme'

interface DiscoveryHeroProps {
  onCreate: () => void
}

/** 远山剪影：压扁的椭圆弧叠在渐变上，避免大块纯色发死 */
const HERO_RIDGE =
  'pointer-events-none absolute inset-0 ' +
  'bg-[radial-gradient(ellipse_60%_100%_at_50%_130%,#6f6a5033_0%,#6f6a501f_45%,transparent_70%)]'

const HERO_SURFACE =
  'relative overflow-hidden rounded-[5px] border border-[#c9a66e38] ' +
  'bg-[radial-gradient(70%_90%_at_82%_12%,#e2ba7440,transparent_62%),' +
  'radial-gradient(60%_70%_at_18%_105%,#0a2a3340,transparent_68%),' +
  'linear-gradient(120deg,#111c21_0%,#0d171c_45%,#142228_100%)]'

const GUIDE_CARD =
  'group rounded-[4px] border border-[#c9a66e2e] bg-[#ffffff05] p-3.5 text-left ' +
  'transition hover:border-[#c9a66e] hover:bg-[#c9a66e12]'

export function DiscoveryHero({ onCreate }: DiscoveryHeroProps) {
  return (
    <section className={HERO_SURFACE}>
      <div className={HERO_RIDGE} aria-hidden />

      <div className="relative grid gap-6 p-7 lg:grid-cols-[1fr_260px] lg:items-center lg:p-10">
        <div>
          <p className="flex items-center gap-2.5 font-serif text-[10px] tracking-[2.5px] text-[#d9b783]">
            <span className="h-px w-6 bg-current" aria-hidden />
            MYRIAD CHRONICLE
          </p>
          <h1 className="mt-3 text-4xl leading-[1.25] font-semibold tracking-[0.06em] text-[#f0e6d3] sm:text-5xl">
            每一个世界
            <br />
            都有<span className="text-[#d9b783]">无限可能</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-[#b2bcb5]">
            由 AI 驱动的世界模拟平台。你定义规则，赋予众生人格，
            故事将由世界留下的事件孕育而成。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              variant="plain"
              className={CREATOR_GOLD_BUTTON}
              onClick={() =>
                document.getElementById('world-grid')?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              探索世界 →
            </Button>
            <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} onClick={onCreate}>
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
            <button key={item.title} type="button" onClick={onCreate} className={GUIDE_CARD}>
              <p className="text-sm text-[#e7dfcf]">{item.title}</p>
              <p className="mt-0.5 text-[11px] text-[#8e9a95]">{item.hint}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
