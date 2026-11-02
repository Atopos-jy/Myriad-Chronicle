import { LogOut, Menu, Orbit } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import {
  CREATOR_ACCOUNT,
  CREATOR_AVATAR,
  CREATOR_BRAND,
  CREATOR_DRAWER_ACCOUNT,
  CREATOR_DRAWER_LOGOUT,
  CREATOR_DRAWER_NAV,
  CREATOR_HEADER,
  CREATOR_ICON_BUTTON,
  CREATOR_MENU_BUTTON,
  CREATOR_NAV_LIST,
  CREATOR_SHELL,
  CREATOR_SKIP,
} from '@/constants/creator-theme'
import { PLATFORM_NAV } from '@/constants/navigation'
import { useAuthStore } from '@/stores/useAuthStore'

/**
 * 当前应高亮的导航项：按完整路径前缀取最长匹配，
 * 这样 `/worlds/:id` 仍归属「我的世界」，而 `/worlds/new` 不会被它抢走。
 */
function resolveActiveTarget(pathname: string) {
  return PLATFORM_NAV.filter(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  ).sort((a, b) => b.to.length - a.to.length)[0]?.to
}

/** 主神页面独立外壳，墨色底与暖金描边。 */
export function CreatorShell() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const location = useLocation()
  const [navOpen, setNavOpen] = useState(false)
  const activeTarget = resolveActiveTarget(location.pathname)
  const closeNav = () => setNavOpen(false)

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
              aria-current={item.to === activeTarget ? 'page' : undefined}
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
          <Button variant="plain" className={CREATOR_ICON_BUTTON} aria-label="退出登录" onClick={logout}>
            <LogOut size={17} />
          </Button>
        </div>

        <Button
          variant="plain"
          className={CREATOR_MENU_BUTTON}
          aria-label="打开导航"
          aria-expanded={navOpen}
          aria-haspopup="dialog"
          onClick={() => setNavOpen(true)}
        >
          <Menu size={19} />
        </Button>
      </header>

      <Drawer open={navOpen} title="诸天导航" onClose={() => setNavOpen(false)}>
        <nav className={CREATOR_DRAWER_NAV} aria-label="移动端主导航">
          {PLATFORM_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={closeNav}
              aria-current={item.to === activeTarget ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={CREATOR_DRAWER_ACCOUNT}>
          <p>主神 · {user?.username ?? '造物者'}</p>
          <p>退出后需重新进入万象境</p>
          <Button
            variant="plain"
            className={CREATOR_DRAWER_LOGOUT}
            onClick={() => {
              closeNav()
              logout()
            }}
          >
            <LogOut size={15} />
            退出登录
          </Button>
        </div>
      </Drawer>

      <main id="creator-main">
        <Outlet />
      </main>
    </div>
  )
}
