/** 人物关系 service：有向关系，对应 /api/characters/{id}/relationships。 */

import type {
  Relationship,
  RelationshipCreateInput,
  RelationshipUpdateInput,
} from '../types/domain'
import { http } from './http'

export const relationshipsApi = {
  /** 关系图用：一次拿全世界的边，带两端角色名 */
  listByWorld: (worldId: string) =>
    http.get<Relationship[]>(`/api/worlds/${worldId}/relationships`),
  create: (fromCharacterId: string, input: RelationshipCreateInput) =>
    http.post<Relationship>(`/api/characters/${fromCharacterId}/relationships`, input),
  update: (relationshipId: string, patch: RelationshipUpdateInput) =>
    http.patch<Relationship>(`/api/relationships/${relationshipId}`, patch),
  remove: (relationshipId: string) => http.delete(`/api/relationships/${relationshipId}`),
}
