import { LogOut, Orbit } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import {
  CREATOR_ACCOUNT,
  CREATOR_AVATAR,
  CREATOR_BRAND,
  CREATOR_HEADER,
  CREATOR_ICON_BUTTON,
  CREATOR_NAV_LIST,
  CREATOR_SHELL,
  CREATOR_SKIP,
} from '@/constants/creator-theme'
import { PLATFORM_NAV } from '@/constants/navigation'
import { useAuthStore } from '@/stores/useAuthStore'

/** 主神页面独立外壳，墨色底与暖金描边。 */
export function CreatorShell() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const location = useLocation()

  return (
    <div className={CREATOR_SHELL}>
      <a href="#creator-main" className={CREATOR_SKIP}>
        跳到主要内容
      </a>

      <header className={CREATOR_HEADER}>
        <Link className={CREATOR_BRAND} to="/worlds" aria-label="万象境 · 我的世界">
          <Orbit size={29} strokeWidth={1} aria-hidden />
          <span>
            万象境<small>MYRIAD CHRONICLE</small>
          </span>
          <i>造境</i>
        </Link>

        <nav className={CREATOR_NAV_LIST} aria-label="主导航">
          {PLATFORM_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={
                location.pathname + location.search === item.to ? 'page' : undefined
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={CREATOR_ACCOUNT}>
          <span>主神 · {user?.username ?? '造物者'}</span>
          <span className={CREATOR_AVATAR} aria-hidden>
            {(user?.username ?? '神').slice(0, 1)}
          </span>
          <Button
            variant="plain"
            className={CREATOR_ICON_BUTTON}
            aria-label="退出登录"
            onClick={logout}
          >
            <LogOut size={17} />
          </Button>
        </div>
      </header>

      <main id="creator-main">
        <Outlet />
      </main>
    </div>
  )
}
