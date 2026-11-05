import { useState } from 'react'
import { Mountain, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { PageContainer } from '@/components/ui/PageContainer'
import {
  CREATOR_EYEBROW,
  EDITOR_HEADING,
} from '@/constants/creator-theme'
import { WORLD_SCENERY } from '@/constants/world'
import { worldsApi } from '@/services/worlds'

import { GenesisLanding } from './components/GenesisLanding'
import { GenesisWizard } from './components/GenesisWizard'

/**
 * 创世殿：全站唯一的创建入口。
 *
 * 分步只改变呈现，提交仍是最后一步一次 POST；草稿留在页面内存，
 * 中途离开即重填，不写入 localStorage。
 */
export function WorldCreatePage() {
  const navigate = useNavigate()
  const [started, setStarted] = useState(false)

  if (!started) return <GenesisLanding onStart={() => setStarted(true)} />

  return (
    <PageContainer className="pt-9 pb-16 text-[#e7dfcf] max-[600px]:pt-6 max-[600px]:pb-10">
      <header className={EDITOR_HEADING}>
        <p className={CREATOR_EYEBROW}>
          <span /> THE GENESIS HALL
        </p>
        <h1>创世殿</h1>
        <p>落笔定山河，为新的世界写下最初的法则。创建只在这里发生。</p>
      </header>

      <div className="mt-8 grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-start gap-8 max-[1000px]:grid-cols-1">
        <GenesisWizard
          onSubmit={worldsApi.create}
          onSaved={(world) => navigate(`/worlds/${world.id}`)}
        />

        <aside
          className="sticky top-7 min-h-[610px] overflow-hidden rounded-[5px] border border-[#c9a66e38] bg-[#111c21] max-[1000px]:relative max-[1000px]:top-auto max-[1000px]:min-h-[340px] [&>img]:absolute [&>img]:inset-0 [&>img]:size-full [&>img]:object-cover [&>img]:object-[55%_center] after:absolute after:inset-0 after:bg-[linear-gradient(0deg,#0c1418_0%,#0c1418bb_25%,transparent_75%)]"
          aria-label="世界场景预览"
        >
          <img src={WORLD_SCENERY.mountain} alt="墨色山河与远处城郭的世界场景意象" />
          <div className="absolute right-7 bottom-[30px] left-7 z-1 max-[600px]:right-5 max-[600px]:bottom-5 max-[600px]:left-5">
            <p className={CREATOR_EYEBROW}>
              <Mountain size={14} /> 山河初现
            </p>
            <h2 className="my-5 text-[28px] font-normal tracking-[4px] text-[#f0e6d3]">
              一念起，万象生
            </h2>
            <p className="text-[13px] leading-[2] text-[#bcb8aa]">
              时代、文明与天地法则，将成为这个世界的最初底色。
            </p>
            <small className="mt-7 flex items-center gap-[7px] text-[10px] leading-[1.8] text-[#9ba5a4] [&_svg]:shrink-0">
              <Sparkles size={13} /> 场景意象预览，不代表实际世界地理
            </small>
          </div>
        </aside>
      </div>
    </PageContainer>
  )
}
