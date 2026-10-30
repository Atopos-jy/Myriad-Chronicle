import { ArrowRight, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { CREATOR_GOLD_BUTTON } from '@/constants/creator-theme'
import { WORLD_SCENERY } from '@/constants/world'

interface Props {
  onCreate: () => void
  worldCount: number
  characterCount: number
}

/** 造境首页横幅：暮色城池 + 竖排题词 */
export function CreationHero({ onCreate, worldCount, characterCount }: Props) {
  return (
    <section
      className="relative h-[clamp(390px,33vw,510px)] overflow-hidden border-b border-[#c9a66e38] max-[760px]:h-[445px]"
      aria-labelledby="creation-title"
    >
      <img
        src={WORLD_SCENERY.city}
        alt="暮色中山水环抱的城池，万家灯火沿河铺展"
        fetchPriority="high"
        className="size-full object-cover object-[center_47%] max-[760px]:object-[61%_center]"
      />

      <div className="absolute inset-0 bg-[linear-gradient(90deg,#090e11ed_0%,#0b1218a6_28%,#0b121824_61%,#080e163b),linear-gradient(0deg,#0c1418_0%,transparent_35%)] max-[760px]:bg-[linear-gradient(90deg,#080f16db,#080f1660),linear-gradient(0deg,#0c1418,transparent_55%)]" />

      <div className="absolute top-[10%] left-[6.5%] max-[1100px]:top-[8%] max-[760px]:top-[35px] max-[760px]:left-[7%]">
        <p className="flex items-center gap-2.5 font-serif text-[11px] tracking-[2.5px] text-[#e8c49a] [&>span]:h-px [&>span]:w-6 [&>span]:bg-current">
          <span /> 天地未定，皆在一念之间
        </p>
        <h1
          id="creation-title"
          className="mt-[22px] mb-4 text-[clamp(48px,4.3vw,68px)] leading-[1.18] font-semibold tracking-[8px] text-[#f6ecd7] [text-shadow:0_3px_20px_#0b0e13a1] max-[1100px]:mt-[18px] max-[1100px]:mb-3.5 max-[1100px]:text-[52px] max-[760px]:mt-6 max-[760px]:text-[51px]"
        >
          一念创世
          <br />
          <em className="text-[#e5c295] not-italic">万象自生</em>
        </h1>
        <p className="text-[13px] leading-[1.9] tracking-[1px] text-[#ccc5b8] max-[760px]:text-xs">
          你创造世界，赋予规则与生命。
          <br />
          此后，众生各有意志，命运自行交织。
        </p>
        <Button
          variant="plain"
          className={`${CREATOR_GOLD_BUTTON} mt-6!`}
          onClick={onCreate}
        >
          <Sparkles size={16} aria-hidden /> 创造一个世界 <ArrowRight size={17} aria-hidden />
        </Button>
        <div className="mt-6 flex items-center gap-[22px] text-[11px] text-[#bdb5a7] [&_b]:mr-[7px] [&_b]:font-serif [&_b]:text-2xl [&_b]:font-normal [&_b]:text-[#ead4b4] [&_i]:h-5 [&_i]:w-px [&_i]:bg-[#c9a66e38]">
          <span>
            <b>{worldCount.toString().padStart(2, '0')}</b> 方天地
          </span>
          <i />
          <span>
            <b>{characterCount.toString().padStart(2, '0')}</b> 位众生
          </span>
        </div>
      </div>

      <div
        className="absolute top-16 right-[6%] text-[15px] leading-[2.2] tracking-[6px] text-[#eadbc4cb] [writing-mode:vertical-rl] max-[760px]:hidden"
        aria-hidden
      >
        你是万象之始
        <br />
        亦是天地之外
      </div>

      <p className="absolute right-[6%] bottom-[33px] text-[11px] tracking-[3px] text-[#dcc9a2a1] max-[760px]:right-[7%] max-[760px]:bottom-5 max-[760px]:text-[9px]">
        山河为卷 · 众生为笔
      </p>
    </section>
  )
}
