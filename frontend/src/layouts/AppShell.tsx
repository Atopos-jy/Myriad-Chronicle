/** 应用外壳：左侧导航 + 右侧内容区，各页面通过路由Outlet 渲染。 */

import { Button } from '@/components/ui/Button'
import { NavLink, Outlet } from 'react-router-dom'

import { useAuthStore } from '../stores/useAuthStore'

const NAV_ITEMS = [
  { to: '/worlds', label: '世界' },
  { to: '/chat', label: 'Agent 对话' },
]

export function AppShell() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  return (
    <div className="flex min-h-screen bg-stone-50 text-stone-800">
      <aside className="flex w-56 shrink-0 flex-col border-r border-stone-200 bg-white">
        <div className="border-b border-stone-200 px-6 py-6">
          <h1 className="text-2xl tracking-[0.3em] text-stone-900">万象境</h1>
          <p className="mt-1 text-[10px] tracking-[0.2em] text-stone-400">MYRIAD CHRONICLE</p>
        </div>

        <nav className="flex flex-col gap-1 p-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded px-3 py-2 text-sm transition ${
                  isActive
                    ? 'bg-stone-100 font-medium text-stone-900'
                    : 'text-stone-500 hover:bg-stone-50 hover:text-stone-800'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* 底部：当前用户 + 退出 */}
        <div className="mt-auto border-t border-stone-200 px-6 py-4">
          {user && (
            <>
              <p className="truncate text-sm text-stone-700">{user.username}</p>
              <p className="truncate text-[11px] text-stone-400">{user.email}</p>
            </>
          )}
          <Button variant="plain"
            type="button"
            onClick={logout}
            className="mt-2 text-[11px] text-stone-400 hover:text-red-600"
          >
            退出登录
          </Button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  )
}
