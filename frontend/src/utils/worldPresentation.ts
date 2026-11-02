import type { Chapter, Character, CharacterReaction, StoryEvent, World } from '@/types/domain'

/**
 * 天机录与观天台共用的事件视图模型。
 *
 * 世界事件是事实记录：描述取自 `trigger.description`，角色行动由
 * `advance` 写进 `result.reactions`，两者同属一条事实，不另做拼装。
 */
export interface EventRecord {
  id: string
  /** 事件类型，见 EVENT_TYPE_LABEL */
  type: string
  description: string
  /** 参与者角色名；角色已被删除时退化为 id */
  participants: string[]
  /** 该事件已记录的角色行动 */
  reactions: CharacterReaction[]
  chapterId: string | null
  chapterTitle: string | null
  /** 记录保存的服务器时间，与世界历法无关 */
  recordedAt: string
}

function asText(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value ? value : fallback
}

/** result.reactions 是自由 JSONB，逐条校验后再用，缺字段的条目直接丢弃 */
function parseReactions(result: Record<string, unknown>): CharacterReaction[] {
  const raw = result.reactions
  if (!Array.isArray(raw)) return []
  return raw.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const entry = item as Record<string, unknown>
    if (typeof entry.action !== 'string') return []
    return [
      {
        character_id: asText(entry.character_id),
        character_name: asText(entry.character_name, '众生'),
        action: entry.action,
        dialogue: asText(entry.dialogue),
        reasoning: asText(entry.reasoning),
      },
    ]
  })
}

/** 把事件表记录转成展示模型；不补造事件里没有的内容。 */
export function eventRecords(
  events: StoryEvent[],
  chapters: Chapter[],
  characters: Character[],
): EventRecord[] {
  const chapterTitle = new Map(chapters.map((chapter) => [chapter.id, chapter.title]))
  const characterName = new Map(characters.map((character) => [character.id, character.name]))

  return events.map((event) => ({
    id: event.id,
    type: event.type,
    description: asText(event.trigger.description, '未记录事件描述'),
    participants: event.participants.map((id) => characterName.get(id) ?? id),
    reactions: parseReactions(event.result),
    chapterId: event.chapter_id,
    chapterTitle: event.chapter_id
      ? chapterTitle.get(event.chapter_id) || '未命名章节'
      : null,
    recordedAt: event.created_at,
  }))
}

export function worldTime(world: World): string {
  const time = world.global_state.current_time
  if (typeof time === 'string' && time) return time
  const year = world.global_state.current_year
  const season = world.global_state.current_season
  const parts = [typeof year === 'number' || typeof year === 'string' ? `${year}年` : '', typeof season === 'string' ? season : ''].filter(Boolean)
  return parts.join(' · ') || '世界历法尚未设定'
}
