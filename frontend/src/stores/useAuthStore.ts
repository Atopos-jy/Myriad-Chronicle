/**
 * 登录态（Zustand）：当前用户 + token。
 * token 存 localStorage（utils/authToken），刷新后由 bootstrap() 用 /auth/me 恢复。
 */

import { create } from 'zustand'

import { authApi } from '../services/auth'
import { setUnauthorizedHandler } from '../services/http'
import type { LoginInput, RegisterInput, User } from '../types/domain'
import { setToken } from '../utils/authToken'

interface AuthState {
  user: User | null
  /** 是否已完成一次登录态恢复；未就绪时守卫不跳转，避免刷新被弹去登录页 */
  ready: boolean
  login: (input: LoginInput) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => void
  bootstrap: () => Promise<void>
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  ready: false,

  login: async (input) => {
    const res = await authApi.login(input)
    setToken(res.access_token)
    set({ user: res.user })
  },

  register: async (input) => {
    const res = await authApi.register(input)
    setToken(res.access_token)
    set({ user: res.user })
  },

  logout: () => {
    setToken(null)
    set({ user: null })
  },

  bootstrap: async () => {
    try {
      const user = await authApi.me()
      set({ user, ready: true })
    } catch {
      // token 缺失或失效：清掉残留，按未登录处理
      setToken(null)
      set({ user: null, ready: true })
    }
  },
}))

// 任何请求拿到 401 都清空登录态（token 过期、被剔除等）
setUnauthorizedHandler(() => useAuthStore.getState().logout())
