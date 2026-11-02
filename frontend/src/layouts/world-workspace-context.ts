import { useOutletContext } from 'react-router-dom'
import type { Chapter, Character, Place, Relationship, StoryEvent, World } from '@/types/domain'

export interface WorldWorkspaceContext {
  world: World
  characters: Character[]
  relationships: Relationship[]
  chapters: Chapter[]
  /** 已提交的事实事件，由 events 表读取，不含审计记录 */
  events: StoryEvent[]
  /** 山河志的地点，层级由 parent_id 表达 */
  places: Place[]
  loading: boolean
  reload: () => Promise<void>
}

/** 由世界工作空间提供，子路由不重复建立世界运行上下文。 */
export function useWorldWorkspace(): WorldWorkspaceContext {
  return useOutletContext<WorldWorkspaceContext>()
}
