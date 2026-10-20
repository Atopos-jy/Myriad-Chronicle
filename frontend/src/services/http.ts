/**
 * 后端 HTTP 访问：统一 baseURL、JSON 头、错误抛出。
 * 所有业务 service 都经由此处，切换后端地址只改 VITE_API_BASE_URL。
 */

import { getToken } from '../utils/authToken'

// 8000~8002 在本机不可用，本地开发默认走 8003（见 backend/.env 的 PORT）
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8003'

/**
 * 401 回调。由 auth store 注册，用于 token 过期时清空登录态。
 * 用回调而不是直接 import store，避免 http ↔ store 循环依赖。
 */
let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

/** 携带状态码的请求错误，便于页面区分 404 与 500。 */
export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** 取 FastAPI 的错误文案：优先读 {detail}，非 JSON 时退回原文。 */
async function readError(res: Response): Promise<string> {
  const body = await res.text().catch(() => '')
  try {
    const parsed: unknown = JSON.parse(body)
    if (parsed && typeof parsed === 'object' && 'detail' in parsed) {
      const detail = (parsed as { detail: unknown }).detail
      if (typeof detail === 'string') return detail
    }
  } catch {
    // 非 JSON 响应，退回原文
  }
  return body || `请求失败（${res.status}）`
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { ...authHeaders(), ...(init?.headers ?? {}) },
    })
  } catch {
    // fetch 只在网络层失败时 reject（后端未启动 / 断网）
    throw new ApiError('无法连接后端服务，请确认 FastAPI 已启动', 0)
  }

  if (!res.ok) {
    // token 过期或被剔除：清空登录态，让守卫把用户送去登录页
    if (res.status === 401) onUnauthorized?.()
    throw new ApiError(await readError(res), res.status)
  }

  // 204 No Content 没有响应体，不能 json()
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

export const http = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path: string) => request<void>(path, { method: 'DELETE' }),
}
