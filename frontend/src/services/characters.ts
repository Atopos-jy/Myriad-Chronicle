/** 角色 service：对应 /api/worlds/{id}/characters 与 /api/characters/{id}。 */

import type {
  Character,
  CharacterCreateInput,
  CharacterUpdateInput,
} from '../types/domain'
import { http } from './http'

export const charactersApi = {
  listByWorld: (worldId: string) =>
    http.get<Character[]>(`/api/worlds/${worldId}/characters`),
  get: (characterId: string) => http.get<Character>(`/api/characters/${characterId}`),
  create: (worldId: string, input: CharacterCreateInput) =>
    http.post<Character>(`/api/worlds/${worldId}/characters`, input),
  update: (characterId: string, patch: CharacterUpdateInput) =>
    http.patch<Character>(`/api/characters/${characterId}`, patch),
  remove: (characterId: string) => http.delete(`/api/characters/${characterId}`),
}
