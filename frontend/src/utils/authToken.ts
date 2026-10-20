/**
 * token 的本地存储。
 * 单独成文件是为了让 http.ts 能读 token 而不必依赖 auth store，避免循环引用。
 */

const TOKEN_KEY = 'myriad.token'

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY)

export function setToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}
