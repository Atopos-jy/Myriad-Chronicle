/** 认证 service：对应 /api/auth。注册与登录都直接返回 token。 */

import type { AuthResponse, LoginInput, RegisterInput, User } from '../types/domain'
import { http } from './http'

export const authApi = {
  register: (input: RegisterInput) => http.post<AuthResponse>('/api/auth/register', input),
  login: (input: LoginInput) => http.post<AuthResponse>('/api/auth/login', input),
  /** 用于刷新页面后恢复登录态 */
  me: () => http.get<User>('/api/auth/me'),
}
