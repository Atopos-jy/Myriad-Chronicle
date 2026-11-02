import { ArrowLeft, RefreshCw } from 'lucide-react'
import { Link, NavLink, Outlet, useParams } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { PageContainer } from '@/components/ui/PageContainer'
import {
  CREATOR_EMPTY,
  CREATOR_ERROR,
  CREATOR_ICON_BUTTON,
  CREATOR_OUTLINE_BUTTON,
  WORKSPACE_CLOCK,
  WORKSPACE_COLUMN,
  WORKSPACE_HEADER,
  WORKSPACE_HEADER_ROW,
  WORKSPACE_IDENTITY,
  WORKSPACE_MAIN,
  WORKSPACE_NAV_ITEM,
  WORKSPACE_NAV_SOON,
  WORKSPACE_SHELL,
  WORKSPACE_SIDEBAR,
  WORKSPACE_SIDEBAR_FOOTER,
} from '@/constants/creator-theme'
import { WORLD_WORKSPACE_NAV } from '@/constants/navigation'
import { useObservedWorld } from '@/hooks/useObservedWorld'
import { worldTime } from '@/utils/worldPresentation'

import type { WorldWorkspaceContext } from './world-workspace-context'

export function WorldWorkspace() {
  const { worldId } = useParams<{ worldId: string }>()
  return <WorkspaceContent key={worldId} worldId={worldId} />
}

function WorkspaceContent({ worldId }: { worldId: string | undefined }) {
  const { data, error, loading, reload } = useObservedWorld(worldId)

  if (!data && loading) {
    return (
      <div className={CREATOR_EMPTY} role="status">
        正在展开此间山河…
      </div>
    )
  }

  if (!data) {
    return (
      <section className={CREATOR_EMPTY}>
        <h1>无法进入这方天地</h1>
        <p role="alert">{error || '世界不存在'}</p>
        <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} onClick={() => void reload()}>
          重新观照
        </Button>
        <Link to="/worlds">返回我的世界</Link>
      </section>
    )
  }

  const context: WorldWorkspaceContext = { ...data, loading, reload }
  const base = `/worlds/${data.world.id}`

  return (
    <div className={WORKSPACE_SHELL}>
      <nav className={WORKSPACE_SIDEBAR} aria-label="世界导航">
        <p>观世界 · 察众生</p>
        {WORLD_WORKSPACE_NAV.map((item) =>
          item.soon ? (
            <span className={WORKSPACE_NAV_SOON} key={item.segment} aria-disabled="true">
              <item.icon size={19} strokeWidth={1.4} aria-hidden />
              <span>{item.label}</span>
              <small>待开放</small>
            </span>
          ) : (
            <NavLink
              key={item.segment}
              to={item.segment ? `${base}/${item.segment}` : base}
              end
              className={WORKSPACE_NAV_ITEM}
            >
              <item.icon size={19} strokeWidth={1.4} aria-hidden />
              <span>{item.label}</span>
            </NavLink>
          ),
        )}
        <div className={WORKSPACE_SIDEBAR_FOOTER}>
          天地先行
          <br />
          故事随后
        </div>
      </nav>

      <div className={WORKSPACE_COLUMN}>
        <header className={WORKSPACE_HEADER}>
          {/* 用与正文相同的容器收口左右留白，返回箭头与内容左边界对齐 */}
          <PageContainer className={WORKSPACE_HEADER_ROW}>
            <Link to="/worlds" className={CREATOR_ICON_BUTTON} aria-label="返回我的世界">
              <ArrowLeft size={19} />
            </Link>
            <div className={WORKSPACE_IDENTITY}>
              <span>万象境 / 此间天地</span>
              <h1>{data.world.name}</h1>
            </div>
            <div className={WORKSPACE_CLOCK}>
              <span>静观模式</span>
              <p>{worldTime(data.world)}</p>
            </div>
            <Button
              variant="plain"
              className={CREATOR_ICON_BUTTON}
              aria-label="刷新世界记录"
              disabled={loading}
              onClick={() => void reload()}
            >
              <RefreshCw size={17} aria-hidden />
            </Button>
          </PageContainer>
        </header>

        {error && (
          <PageContainer className="pt-4">
            <div className={CREATOR_ERROR} role="alert">
              {error}
              <Button variant="plain" onClick={() => void reload()}>
                重试刷新
              </Button>
            </div>
          </PageContainer>
        )}

        <div className={WORKSPACE_MAIN}>
          <Outlet context={context} />
        </div>
      </div>
    </div>
  )
}
