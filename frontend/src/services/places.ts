/** 山河志 service：对应 /api/worlds/{id}/places 与 /api/places/{id}。 */

import type { Place, PlaceInput } from '@/types/domain'

import { http } from './http'

export const placesApi = {
  /** 某世界的全部地点；层级由 parent_id 表达，前端自行组树 */
  listByWorld: (worldId: string) => http.get<Place[]>(`/api/worlds/${worldId}/places`),
  create: (worldId: string, input: PlaceInput) =>
    http.post<Place>(`/api/worlds/${worldId}/places`, input),
  update: (placeId: string, patch: Partial<PlaceInput>) =>
    http.patch<Place>(`/api/places/${placeId}`, patch),
  remove: (placeId: string) => http.delete(`/api/places/${placeId}`),
}
