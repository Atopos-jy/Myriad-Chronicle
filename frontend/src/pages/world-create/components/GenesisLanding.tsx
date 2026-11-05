import { ArrowRight, Feather, FileText, Layers, Play, Plus, Sparkles, Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { PageContainer } from '@/components/ui/PageContainer'
import { CREATOR_GOLD_BUTTON } from '@/constants/creator-theme'
import { WORLD_SCENERY } from '@/constants/world'

const STEPS = [
  { title: '立世界', text: '确定世界名称、题材、时代与背景。', icon: Feather },
  { title: '定法则', text: '设定世界规则、地理、社会与力量体系。', icon: Layers },
  { title: '育众生', text: '创建角色，赋予人格、目标与记忆。', icon: Users },
  { title: '启演化', text: '让角色自主行动，推动世界与故事发展。', icon: Play },
]

const CARD = 'block! w-full overflow-hidden rounded-lg border border-[#c9a66e65] bg-[#102024] text-left whitespace-normal'
const TITLE = 'flex items-center gap-2 text-lg font-medium tracking-wider text-[#ead4ad]'

export function GenesisLanding({ onStart }: { onStart: () => void }) {
  return (
    <div className="bg-[#08171a] text-[#d4c6aa]">
      <header className="relative isolate overflow-hidden border-b border-[#c9a66e20]">
        <img src="/images/explore/hero-landscape.webp" alt="" className="absolute inset-y-0 right-0 -z-20 h-full w-3/4 object-cover max-[640px]:w-full" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#08171a] from-25% via-[#08171a50] to-transparent max-[640px]:via-[#08171ac0]" />
        <PageContainer width="wide" className="px-[4vw]! py-7">
          <p className="mb-3 text-xs font-semibold tracking-[2px] text-[#d9ad74]">THE GENESIS SANCTUARY</p>
          <h1 className="m-0 text-[46px] font-semibold leading-tight tracking-[5px] text-[#f0dec0]">创世殿</h1>
          <p className="m-0 text-[clamp(26px,3vw,40px)] leading-tight text-[#e5be88]">天地未定，万物待生</p>
          <p className="mt-2 text-lg">从一念之间，开辟一方天地。</p>
          <p className="mt-3 mb-5 text-sm leading-6">设定世界的规则，创造独立的生命，让故事在时间中自然生长。</p>
          <Button variant="plain" className={CREATOR_GOLD_BUTTON} onClick={onStart}><Plus size={16} aria-hidden />开启创世<ArrowRight size={16} aria-hidden /></Button>
        </PageContainer>
      </header>
      <PageContainer width="wide" className="px-[4vw]! py-7">
        <div className="grid grid-cols-2 gap-8 max-[950px]:grid-cols-1">
          <section>
            <h2 className={TITLE}><Sparkles size={17} aria-hidden />选择创世方式</h2>
            <div className="mt-5 grid grid-cols-2 gap-4 max-[520px]:grid-cols-1">
              <Button variant="plain" className={CARD + ' hover:border-[#e0b77a]'} onClick={onStart}>
                <img src={WORLD_SCENERY.mountain} alt="" className="aspect-[2.6] w-full object-cover" />
                <span className="flex items-center gap-3 px-4 py-3"><Feather size={20} aria-hidden /><span className="flex-1"><strong className="block text-[#ead4ad]">空白创世</strong><small className="text-[#a9a490]">从零开始，自定世界的一切。</small></span><ArrowRight size={16} aria-hidden /></span>
              </Button>
              <div className={CARD}>
                <img src={WORLD_SCENERY.city} alt="" className="aspect-[2.6] w-full object-cover" />
                <div className="flex items-center gap-3 px-4 py-3"><Layers size={20} aria-hidden /><div><h3 className="m-0 text-[#ead4ad]">灵感起步</h3><p className="m-0 text-xs text-[#a9a490]">预设模板待开放</p></div></div>
              </div>
            </div>
          </section>
          <section className="border-l border-[#c9a66e40] pl-8 max-[950px]:border-l-0 max-[950px]:pl-0">
            <h2 className={TITLE}><Layers size={17} aria-hidden />创世流程</h2>
            <ol className="relative mt-8 grid list-none grid-cols-4 gap-4 p-0 before:absolute before:inset-x-0 before:top-6 before:h-px before:bg-[#c9a66e40] max-[520px]:grid-cols-2 max-[520px]:before:hidden">
              {STEPS.map(({ title, text, icon: Icon }, index) => (
                <li key={title} className="relative text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-full border border-[#c9a66e65] bg-[#24251d] text-[#dbb47c]"><Icon size={20} aria-hidden /></span>
                  <h3 className="mt-3 text-base font-medium text-[#e4c395]">0{index + 1} {title}</h3>
                  <p className="mt-2 text-xs leading-6 text-[#b4a994]">{text}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <section className="mt-7 border-t border-[#c9a66e20] pt-6">
          <h2 className={TITLE}><FileText size={17} aria-hidden />我的创世草稿</h2>
          <p className="mt-4 rounded border border-[#c9a66e25] bg-[#102024] px-5 py-6 text-sm text-[#b4a994]">暂无已保存草稿。当前表单仅在创世过程中保留填写内容。</p>
        </section>
      </PageContainer>
    </div>
  )
}
