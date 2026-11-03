import { EXPLORE_ART } from '@/constants/world'

interface Props {
  hasWorld: boolean
  filtering: boolean
}

export function ExploreEmptyState({ hasWorld, filtering }: Props) {
  const title = hasWorld
    ? '更多世界，正在等待诞生'
    : filtering ? '没有符合条件的世界' : '暂时没有可预览的世界'
  const description = filtering && !hasWorld
    ? '试试其他题材，或调整搜索关键词。'
    : '新的世界经创作者授权公开后，将在这里与你相逢。'

  return (
    <div className="flex flex-col items-center px-4 pt-9 pb-6 text-center" role="status">
      <img src={EXPLORE_ART.ornament} alt="" width={204} height={51}
        className="h-[51px] w-[204px] object-contain mix-blend-screen" />
      <p className="mt-3 text-[18px] tracking-[2px] text-[#e8dcc3] max-sm:text-base">{title}</p>
      <p className="mt-2 text-xs leading-6 tracking-[1px] text-[#9ca8a0]">{description}</p>
    </div>
  )
}
