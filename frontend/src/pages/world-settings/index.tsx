import { useState } from 'react'

import { PageContainer } from '@/components/ui/PageContainer'
import { useWorldWorkspace } from '@/layouts/world-workspace-context'
import { worldsApi } from '@/services/worlds'
import { SettingsForm } from './components/SettingsForm'

export function WorldSettingsPage() {
  const { world, reload } = useWorldWorkspace()
  const [refreshError, setRefreshError] = useState<string | null>(null)

  const refresh = () => {
    setRefreshError(null)
    void reload().catch(() =>
      setRefreshError('设定已保存，但世界数据刷新失败，请刷新页面查看最新内容。'),
    )
  }

  return (
    <div className="relative isolate bg-[#111b24] text-[#e7dfcf]">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 overflow-hidden">
        <img src="/images/explore/hero-landscape.webp" alt="" className="h-full w-full object-cover object-center opacity-70" />
        <div className="absolute inset-0 bg-linear-to-r from-[#111b24] via-[#111b2480] to-transparent" />
        <div className="absolute inset-0 bg-linear-to-t from-[#111b24] to-transparent" />
      </div>
      <PageContainer width="wide" className="px-[clamp(20px,3vw,48px)]! pt-6 pb-12">
      <header className="mb-6">
        <h1 className="m-0 flex items-center gap-3 text-[clamp(30px,4vw,48px)] font-semibold tracking-[4px] text-[#edc995]">世界设定<span className="rounded border border-[#bb5943] px-1 py-1 text-[10px] tracking-normal text-[#dc795f] [writing-mode:vertical-rl]">设定</span></h1>
        <p className="mt-2 text-sm leading-7 text-[#d6c8b0]">修订「{world.name}」的基础设定与天地法则，构建此界的根基与气象。</p>
      </header>

      {refreshError && (
        <p
          className="text-[13px] leading-[1.8] text-[#f2a39a] wrap-anywhere"
          role="alert"
        >
          {refreshError}
        </p>
      )}

      <SettingsForm
        key={world.id}
        world={world}
        onSubmit={(input) => worldsApi.update(world.id, input)}
        onSaved={refresh}
      />
      </PageContainer>
    </div>
  )
}
