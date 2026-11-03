import { ArrowRight } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { PageContainer } from '@/components/ui/PageContainer'
import { CREATOR_GOLD_BUTTON } from '@/constants/creator-theme'
import { EXPLORE_ART } from '@/constants/world'

export function DiscoveryHero() {
  const browse = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('world-grid')?.scrollIntoView({
      behavior: reducedMotion ? 'instant' : 'smooth',
      block: 'start',
    })
  }

  return (
    <section className="relative isolate overflow-hidden border-b border-[#c9a66e1a] bg-[#0a1518]">
      <img src={EXPLORE_ART.hero} alt="" fetchPriority="high"
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-[72%] object-cover object-right max-md:w-full max-md:opacity-60" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0a1518_0%,#0a1518_26%,#0a1518e6_36%,#0a151840_53%,transparent_70%)] max-md:bg-[linear-gradient(90deg,#0a1518e6,#0a151855)]" />
      <PageContainer width="wide" className="flex min-h-[328px] items-center py-8 sm:py-9 max-sm:min-h-[350px]">
        <div className="max-w-[620px]">
          <p className="flex items-center gap-2.5 text-[11px] tracking-[2px] text-[#d8b681]">
            <span className="h-px w-6 bg-[#d8b681]" aria-hidden /> WORLDS BEYOND
          </p>
          <h1 className="mt-4 text-[44px] leading-[1.25] font-medium tracking-[4px] text-[#f0e4d0] max-sm:text-[34px]">
            诸天万界
            <span className="mt-1 block text-[#d8b681] max-sm:text-[30px]">去看别人的天地</span>
          </h1>
          <p className="mt-4 text-[13px] leading-7 tracking-[1px] text-[#c4c3b6] max-sm:max-w-72 max-sm:text-xs">
            走进创作者愿意开放的世界，发现不同的规则、众生与故事。
          </p>
          <Button variant="plain" className={`${CREATOR_GOLD_BUTTON} mt-6`} onClick={browse}>
            探索世界预览 <ArrowRight size={17} aria-hidden />
          </Button>
        </div>
      </PageContainer>
    </section>
  )
}
