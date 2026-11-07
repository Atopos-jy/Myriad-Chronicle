/** 剧情 service：对应 /api/worlds、/api/chapters 下的章节接口。 */

import type {
  AdvanceInput,
  AdvanceResult,
  Chapter,
  ChapterNovel,
  ChapterCreateInput,
  ChooseResult,
  StoryEvent,
} from '@/types/domain'

import { http } from './http'

export interface EventQuery {
  /** 事件类型；留空返回全部事实事件 */
  type?: string
  /** 只看某一章 */
  chapterId?: string
  /** 是否带上被拒事件的审计记录，默认只读事实 */
  includeAudit?: boolean
  limit?: number
  before?: string
}

/** 把查询条件拼成 query string，空值不拼。 */
function buildEventQuery(query: EventQuery): string {
  const params = new URLSearchParams()
  if (query.type) params.set('type', query.type)
  if (query.chapterId) params.set('chapter_id', query.chapterId)
  if (query.includeAudit) params.set('include_audit', 'true')
  if (query.limit) params.set('limit', String(query.limit))
  if (query.before) params.set('before', query.before)
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export const storyApi = {
  step: (worldId: string, input: { request_id: string; event: string; kind?: 'event' | 'oracle'; participants?: string[] }) =>
    http.post<Chapter>(`/api/worlds/${worldId}/step`, input),
  checkEvent: (worldId: string, input: { event: string; participants: string[] }) =>
    http.post<{ allowed: boolean; reason: string; violations: string[]; checked_by: 'precheck' | 'world_agent' | 'fallback' }>(`/api/worlds/${worldId}/check`, input),
  getNovel: (chapterId: string) =>
    http.get<ChapterNovel | null>(`/api/chapters/${chapterId}/novel`),
  compileNovel: (chapterId: string) =>
    http.post<ChapterNovel>(`/api/chapters/${chapterId}/novel`, {}),
  /** 某世界的章节列表，按序号升序 */
  listChapters: (worldId: string) => http.get<Chapter[]>(`/api/worlds/${worldId}/chapters`),

  /** 某世界已提交的事实事件，按保存时间倒序；默认不含审计记录 */
  listEvents: (worldId: string, query: EventQuery = {}) =>
    http.get<StoryEvent[]>(`/api/worlds/${worldId}/events${buildEventQuery(query)}`),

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
