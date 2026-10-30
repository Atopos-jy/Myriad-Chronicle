import { Focus, Minus, Plus } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { CREATOR_ICON_BUTTON } from '@/constants/creator-theme'
import { worldScenery } from '@/constants/world'
import type { World } from '@/types/domain'

interface Props {
  world: World
  zoom: number
  onZoom: (zoom: number) => void
}

/** 场景层：背景图 + 暗角 + 竖排世界名 + 缩放控件 */
export function WorldScene({ world, zoom, onZoom }: Props) {
  return (
    <>
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={worldScenery(world.genre)}
          alt="群山与城池构成的世界意象场景"
          style={{ transform: `scale(${zoom})` }}
          fetchPriority="high"
          className="size-full object-cover object-center transition-transform duration-[380ms] motion-reduce:transition-none"
        />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,#0b1419ef,transparent_48%,#0b14193d_85%,#0b14197a),linear-gradient(90deg,#0b141960,transparent_30%,transparent_75%,#0b141940)]" />

      <div
        className="absolute top-[23%] right-[25%] flex flex-col items-center text-[#f0dfb9] [text-shadow:0_2px_6px_#000] max-[1100px]:right-[27%] max-[760px]:top-[160px] max-[760px]:right-[33%]"
        aria-hidden
      >
        <span className="mb-3.5 text-[9px] tracking-[5px]">此间天地</span>
        <strong className="text-[40px] font-medium tracking-[10px] [writing-mode:vertical-rl] max-[760px]:text-[34px]">
          {world.name}
        </strong>
        <i className="mt-3 border border-[#bb6c4b] bg-[#7b3026d9] p-[5px] text-[10px] text-[#efc8af] not-italic">
          万象
        </i>
      </div>

      <div className="absolute top-[104px] left-[30px] flex flex-col gap-2 [text-shadow:0_1px_8px_#000] max-[760px]:top-[430px] max-[760px]:left-5 [&>span]:text-[17px] [&>span]:tracking-[5px] [&>span]:text-[#efe3cb] [&>small]:text-[10px] [&>small]:tracking-[1px] [&>small]:text-[#d0c6b5] max-[760px]:[&>span]:text-sm max-[760px]:[&>span]:tracking-[2px] max-[760px]:[&>small]:text-[9px]">
        <span>山河如是，众生自往。</span>
        <small>题材意象场景 · 非实际地理定位</small>
      </div>

      <div
        className="absolute right-[112px] bottom-[266px] flex items-center gap-[5px] rounded border border-[#c9a66e42] bg-[#0c181de6] p-[3px] font-serif text-[11px] max-[760px]:top-[486px] max-[760px]:right-3.5 max-[760px]:bottom-auto"
        aria-label="场景缩放"
      >
        <Button
          variant="plain"
          className={CREATOR_ICON_BUTTON}
          aria-label="缩小场景"
          disabled={zoom <= 1}
          onClick={() => onZoom(Math.max(1, zoom - 0.15))}
        >
          <Minus size={17} />
        </Button>
        <span className="min-w-[34px] text-center text-[#ccbd9b]">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          variant="plain"
          className={CREATOR_ICON_BUTTON}
          aria-label="放大场景"
          disabled={zoom >= 1.6}
          onClick={() => onZoom(Math.min(1.6, zoom + 0.15))}
        >
          <Plus size={17} />
        </Button>
        <Button
          variant="plain"
          className={CREATOR_ICON_BUTTON}
          aria-label="复位场景"
          onClick={() => onZoom(1)}
        >
          <Focus size={17} />
        </Button>
      </div>
    </>
  )
}
