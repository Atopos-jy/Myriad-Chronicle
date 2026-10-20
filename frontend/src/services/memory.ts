/** 记忆与运行时状态 service。 */

import type {
  CharacterMemory,
  MemoryCreateInput,
  RuntimeState,
} from '../types/domain'
import { http } from './http'

export interface MemoryQuery {
  characterId?: string
  memoryType?: string
  /** 内容关键词 */
  q?: string
  limit?: number
}

/** 把查询条件拼成 query string，空值不拼。 */
function buildQuery(query: MemoryQuery): string {
  const params = new URLSearchParams()
  if (query.characterId) params.set('character_id', query.characterId)
  if (query.memoryType) params.set('memory_type', query.memoryType)
  if (query.q) params.set('q', query.q)
  if (query.limit) params.set('limit', String(query.limit))
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export const memoryApi = {
  listByWorld: (worldId: string, query: MemoryQuery = {}) =>
    http.get<CharacterMemory[]>(`/api/worlds/${worldId}/memories${buildQuery(query)}`),
  create: (characterId: string, input: MemoryCreateInput) =>
    http.post<CharacterMemory>(`/api/characters/${characterId}/memories`, input),
  update: (memoryId: string, patch: Partial<MemoryCreateInput>) =>
    http.patch<CharacterMemory>(`/api/memories/${memoryId}`, patch),
  remove: (memoryId: string) => http.delete(`/api/memories/${memoryId}`),
}

export const runtimeStateApi = {
  get: (characterId: string) =>
    http.get<RuntimeState>(`/api/characters/${characterId}/runtime-state`),
  put: (characterId: string, state: Pick<RuntimeState, 'health' | 'location'>) =>
    http.put<RuntimeState>(`/api/characters/${characterId}/runtime-state`, state),
}
