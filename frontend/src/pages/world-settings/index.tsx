import { useState } from 'react'

import { PageContainer } from '@/components/ui/PageContainer'
import { WorldEditor } from '@/components/world/WorldEditor'
import { CREATOR_EYEBROW, EDITOR_HEADING } from '@/constants/creator-theme'
import { useWorldWorkspace } from '@/layouts/world-workspace-context'
import { worldsApi } from '@/services/worlds'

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
    <PageContainer width="narrow" className="pt-9 pb-16 text-[#e7dfcf] max-[600px]:pt-6 max-[600px]:pb-10">
      <header className={EDITOR_HEADING}>
        <p className={CREATOR_EYEBROW}>
          <span /> WORLD SETTINGS
        </p>
        <h1>世界设定</h1>
        <p>修订「{world.name}」的基础设定与天地法则。</p>
      </header>

      {refreshError && (
        <p
          className="text-[13px] leading-[1.8] text-[#f2a39a] wrap-anywhere"
          role="alert"
        >
          {refreshError}
        </p>
      )}

      <WorldEditor
        initialWorld={world}
        submitLabel="保存设定"
        onSubmit={(input) => worldsApi.update(world.id, input)}
        onSaved={refresh}
      />
    </PageContainer>
  )
}
