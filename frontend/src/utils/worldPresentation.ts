import type { Chapter, World } from '@/types/domain'

export interface RecordedEvent { id: string; title: string; text: string; date: string; chapterId: string }

/** 只展示已持久化的反应；不把界面意象当成世界事实。 */
export function recordedEvents(chapters: Chapter[]): RecordedEvent[] {
  return [...chapters].sort((a, b) => b.chapter_index - a.chapter_index).flatMap((chapter) => {
    const reactions: unknown = chapter.context.reactions
    if (!Array.isArray(reactions)) return []
    return reactions.flatMap((reaction: unknown, index) => {
      if (!reaction || typeof reaction !== 'object' || !('action' in reaction) || typeof reaction.action !== 'string') return []
      const name = 'character_name' in reaction && typeof reaction.character_name === 'string' ? reaction.character_name : '众生'
      return [{ id: `${chapter.id}-${index}`, title: name, text: reaction.action, date: chapter.updated_at, chapterId: chapter.id }]
    })
  })
}

export function worldTime(world: World): string {
  const time = world.global_state.current_time
  if (typeof time === 'string' && time) return time
  const year = world.global_state.current_year
  const season = world.global_state.current_season
  const parts = [typeof year === 'number' || typeof year === 'string' ? `${year}年` : '', typeof season === 'string' ? season : ''].filter(Boolean)
  return parts.join(' · ') || '世界历法尚未设定'
}
