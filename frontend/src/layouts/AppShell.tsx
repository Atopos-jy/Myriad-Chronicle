/**
 * 应用外壳：顶部导航 + 左侧分类栏 + 内容区。
 *
 * 左侧分类直接写进 URL（?genre= / ?sort= / ?q=），
 * 这样侧栏不需要知道页面逻辑，世界页按参数筛选即可。
 */

import { useAuthStore } from '@/stores/useAuthStore'
import { Bell, LayoutGrid, Search, Settings } from 'lucide-react'
import { Link, NavLink, Outlet, useSearchParams } from 'react-router-dom'

import { DISCOVER_GENRES, DISCOVER_SORTS, MAIN_NAV } from '@/constants/navigation'

export function AppShell() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const [params, setParams] = useSearchParams()

  const genre = params.get('genre')
  const sort = params.get('sort')
  const keyword = params.get('q') ?? ''

  const quickActive = !genre && (sort === 'hot' || sort === 'new' ? sort : 'recommend')

  /** 侧栏切换只改与筛选相关的参数，关键字保留。 */
  const applyFilter = (next: { genre?: string; sort?: string }) => {
    const draft = new URLSearchParams(params)
    draft.delete('genre')
    draft.delete('sort')
    if (next.genre) draft.set('genre', next.genre)
    if (next.sort) draft.set('sort', next.sort)
    setParams(draft, { replace: true })
  }

  const setKeyword = (value: string) => {
    const draft = new URLSearchParams(params)
    if (value.trim()) draft.set('q', value)
    else draft.delete('q')
    setParams(draft, { replace: true })
  }

  const initial = (user?.username ?? '客').slice(0, 1).toUpperCase()

  return (
    <div className="paper-grain min-h-screen text-[var(--ink-700)]">
      {/* ---------------- 顶栏 ---------------- */}
      <header className="sticky top-0 z-40 border-b border-[var(--ink-200)] bg-[color-mix(in_srgb,var(--paper)_88%,transparent)] backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-5">
          <Link to="/worlds" className="shrink-0">
            <span className="ink-title text-2xl font-semibold tracking-[0.18em]">万象境</span>
            <span className="ml-2 hidden align-middle text-[9px] tracking-[0.28em] text-[var(--ink-400)] sm:inline">
              MYRIAD CHRONICLE
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {MAIN_NAV.map((item) =>
              item.soon ? (
                <span
                  key={item.label}
                  title="即将开放"
                  className="cursor-not-allowed rounded px-3 py-2 text-sm text-[var(--ink-400)]"
                >
                  {item.label}
                </span>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `rounded px-3 py-2 text-sm transition ${
                      isActive
                        ? 'bg-[rgba(177,138,82,0.14)] font-medium text-[var(--ink-900)]'
                        : 'text-[var(--ink-500)] hover:text-[var(--ink-900)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            {/* 搜索：直接写进 ?q=，世界页实时过滤 */}
            <div className="relative hidden sm:block">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-400)]">
                <Search size={15} aria-hidden />
              </span>
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索世界、角色或主题"
                aria-label="搜索世界"
                className="w-56 rounded-full border border-[var(--ink-200)] bg-[var(--paper-card)] py-1.5 pl-8 pr-3 text-xs text-[var(--ink-700)] placeholder:text-[var(--ink-400)] focus:border-[var(--gold)] focus:outline-none lg:w-64"
              />
            </div>

            <button
              type="button"
              aria-label="通知"
              className="rounded-full p-1.5 text-[var(--ink-500)] transition hover:bg-[rgba(177,138,82,0.12)] hover:text-[var(--ink-900)]"
            >
              <Bell size={16} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="设置"
              className="hidden rounded-full p-1.5 text-[var(--ink-500)] transition hover:bg-[rgba(177,138,82,0.12)] hover:text-[var(--ink-900)] sm:block"
            >
              <Settings size={16} aria-hidden />
            </button>

            <div
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--gold-soft)] bg-[linear-gradient(140deg,#f4e6cc,#e2caa2)] text-sm text-[var(--ink-900)]"
              title={user?.email}
            >
              {initial}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px] gap-0 px-0">
        {/* ---------------- 左侧分类 ---------------- */}
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-52 shrink-0 flex-col overflow-y-auto border-r border-[var(--ink-200)] px-3 py-5 lg:flex">
          <p className="mb-2 px-2 text-[10px] tracking-[0.22em] text-[var(--ink-400)]">发现</p>

          {DISCOVER_SORTS.map((item) => {
            const active = quickActive === (item.sort ?? 'recommend')
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => applyFilter({ sort: item.sort })}
                className={`mb-0.5 flex items-center gap-2.5 rounded px-3 py-2 text-left text-sm transition ${
                  active
                    ? 'side-item-active font-medium'
                    : 'text-[var(--ink-500)] hover:bg-[rgba(177,138,82,0.08)] hover:text-[var(--ink-900)]'
                }`}
              >
                <item.icon size={15} aria-hidden />
                {item.label}
              </button>
            )
          })}

          <div className="my-3 border-t border-[var(--ink-200)]" />
          <p className="mb-2 px-2 text-[10px] tracking-[0.22em] text-[var(--ink-400)]">题材</p>

          {DISCOVER_GENRES.map((item) => {
            const active = genre === item.genre
            return (
              <button
                key={item.genre}
                type="button"
                onClick={() => applyFilter({ genre: item.genre })}
                className={`mb-0.5 flex items-center gap-2.5 rounded px-3 py-2 text-left text-sm transition ${
                  active
                    ? 'side-item-active font-medium'
                    : 'text-[var(--ink-500)] hover:bg-[rgba(177,138,82,0.08)] hover:text-[var(--ink-900)]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    active ? 'bg-[var(--gold)]' : 'bg-[var(--ink-200)]'
                  }`}
                />
                {item.label}
              </button>
            )
          })}

          <div className="my-3 border-t border-[var(--ink-200)]" />

          <button
            type="button"
            onClick={() => setParams(new URLSearchParams(), { replace: true })}
            className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm text-[var(--ink-500)] transition hover:bg-[rgba(177,138,82,0.08)] hover:text-[var(--ink-900)]"
          >
            <LayoutGrid size={14} aria-hidden />
            全部分类
          </button>

          {/* 底部：账号与被折叠的原有入口 */}
          <div className="mt-auto border-t border-[var(--ink-200)] pt-3">
            <NavLink
              to="/chat"
              className={({ isActive }) =>
                `mb-2 flex items-center gap-2 rounded px-3 py-2 text-sm transition ${
                  isActive
                    ? 'side-item-active font-medium'
                    : 'text-[var(--ink-500)] hover:bg-[rgba(177,138,82,0.08)] hover:text-[var(--ink-900)]'
                }`
              }
            >
              Agent 对话
            </NavLink>
            {user && (
              <div className="px-3">
                <p className="truncate text-xs text-[var(--ink-700)]">{user.username}</p>
                <p className="truncate text-[10px] text-[var(--ink-400)]">{user.email}</p>
              </div>
            )}
            <button
              type="button"
              onClick={logout}
              className="mt-1.5 px-3 text-[10px] text-[var(--ink-400)] transition hover:text-red-600"
            >
              退出登录
            </button>
          </div>
        </aside>

        {/* ---------------- 内容区 ---------------- */}
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
