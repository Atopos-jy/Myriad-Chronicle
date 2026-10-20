import type { CharacterAction } from '../types/domain'
import { http } from './http'

export const agentApi = {
  /** 让角色针对事件做决策；会真实调用 LLM，较慢 */
  act: (characterId: string, event: string) =>
    http.post<CharacterAction>(`/api/characters/${characterId}/act`, { event }),
}
