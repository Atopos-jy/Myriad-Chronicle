/** 剧情 service：对应 /api/worlds、/api/chapters 下的章节接口。 */

import type {
  AdvanceInput,
  AdvanceResult,
  Chapter,
  ChapterCreateInput,
  ChooseResult,
} from '@/types/domain'

import { http } from './http'

export const storyApi = {
  /** 某世界的章节列表，按序号升序 */
  listChapters: (worldId: string) => http.get<Chapter[]>(`/api/worlds/${worldId}/chapters`),

  /** 新建章节，初始状态为 IDLE */
  createChapter: (worldId: string, input: ChapterCreateInput) =>
    http.post<Chapter>(`/api/worlds/${worldId}/chapters`, input),

  /** 自动推进章节；会真实调用 LLM，耗时随参与角色数增长 */
  advance: (chapterId: string, input: AdvanceInput) =>
    http.post<AdvanceResult>(`/api/chapters/${chapterId}/advance`, input),

  /** 提交用户选择，章节进入结算并结束 */
  choose: (chapterId: string, optionId: string) =>
    http.post<ChooseResult>(`/api/chapters/${chapterId}/choose`, { option_id: optionId }),
}
