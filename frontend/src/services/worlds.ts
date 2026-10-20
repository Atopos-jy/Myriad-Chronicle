/** 世界 service：对应 /api/worlds。 */

import type { World, WorldCreateInput, WorldListItem } from '../types/domain'
import { http } from './http'

export const worldsApi = {
  list: () => http.get<WorldListItem[]>('/api/worlds'),
  get: (worldId: string) => http.get<World>(`/api/worlds/${worldId}`),
  create: (input: WorldCreateInput) => http.post<World>('/api/worlds', input),
  update: (worldId: string, patch: Partial<WorldCreateInput>) =>
    http.patch<World>(`/api/worlds/${worldId}`, patch),
  remove: (worldId: string) => http.delete(`/api/worlds/${worldId}`),
}
