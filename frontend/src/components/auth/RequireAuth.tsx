/** 路由守卫：未登录跳转登录页。

注意 ready 判断——刷新页面时 bootstrapping 尚未完成，
此时 user 为 null 属于「还不知道」而非「确定未登录」，直接跳转会把已登录用户弹走。
*/

import { Navigate, Outlet } from 'react-router-dom'

import { useAuthStore } from '../../stores/useAuthStore'

export function RequireAuth() {
  const user = useAuthStore((s) => s.user)
  const ready = useAuthStore((s) => s.ready)

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 text-sm text-stone-400">
        正在恢复登录状态…
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}
