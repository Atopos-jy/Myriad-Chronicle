/**
 * 诸天万界横幅：品牌标语与阅读入口（墨色底 + 暖金）。
 *
 * 发现页不承载创世：创建唯一的入口在创世殿，这里只负责「看」。
 */

import { Button } from '@/components/ui/Button'
import { CREATOR_GOLD_BUTTON, CREATOR_OUTLINE_BUTTON } from '@/constants/creator-theme'

/** 远山剪影：压扁的椭圆弧叠在渐变上，避免大块纯色发死 */
const HERO_RIDGE =
  'pointer-events-none absolute inset-0 ' +
  'bg-[radial-gradient(ellipse_60%_100%_at_50%_130%,#6f6a5033_0%,#6f6a501f_45%,transparent_70%)]'

const HERO_SURFACE =
  'relative overflow-hidden rounded-[5px] border border-[#c9a66e38] ' +
  'bg-[radial-gradient(70%_90%_at_82%_12%,#e2ba7440,transparent_62%),' +
  'radial-gradient(60%_70%_at_18%_105%,#0a2a3340,transparent_68%),' +
  'linear-gradient(120deg,#111c21_0%,#0d171c_45%,#142228_100%)]'

const QUOTE_PANEL =
  'rounded-[4px] border border-[#c9a66e2e] bg-[#ffffff05] px-5 py-6 ' +
  '[&>p]:m-0 [&>p]:text-[13px] [&>p]:leading-[2.1] [&>p]:tracking-[1px] [&>p]:text-[#d6cdbc] ' +
  '[&>small]:mt-4 [&>small]:block [&>small]:text-[10px] [&>small]:tracking-[2px] [&>small]:text-[#9aa5a0]'

export function DiscoveryHero() {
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
            这里陈列创作者愿意展示的世界。看一方天地的规则与众生，
            再去自己的世界里落笔。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              variant="plain"
              className={CREATOR_GOLD_BUTTON}
              onClick={() =>
                document.getElementById('world-grid')?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              浏览世界 →
            </Button>
            <Button
              variant="plain"
              className={CREATOR_OUTLINE_BUTTON}
              onClick={() =>
                document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              按题材漫游
            </Button>
          </div>
        </div>

        <div className={QUOTE_PANEL}>
          <p>小说只是世界历史的一种表达产物。</p>
          <small>事实由事件沉淀 · 文本由事实写成</small>
        </div>
      </div>
    </section>
  )
}
