/** 「剧情」标签页：章节列表 + 新建入口。 */

import { Button } from '@/components/ui/Button'
import { Empty } from '@/components/ui/Feedback'
import { CHAPTER_STATE_LABEL, type Chapter, type ChapterState } from '@/types/domain'

/** 状态徽章配色：与状态机的推进方向对应，越靠后颜色越「收敛」 */
const STATE_CLASS: Record<ChapterState, string> = {
  IDLE: 'border-stone-300 bg-stone-100 text-stone-600',
  EVENT_TRIGGER: 'border-amber-300 bg-amber-50 text-amber-700',
  CHARACTER_INTERACTION: 'border-sky-300 bg-sky-50 text-sky-700',
  USER_CHOICE: 'border-violet-300 bg-violet-50 text-violet-700',
  STORY_RESOLUTION: 'border-teal-300 bg-teal-50 text-teal-700',
  CHAPTER_END: 'border-emerald-300 bg-emerald-50 text-emerald-700',
}

function stateLabel(state: string): string {
  return CHAPTER_STATE_LABEL[state as ChapterState] ?? state
}

function stateClass(state: string): string {
  return STATE_CLASS[state as ChapterState] ?? STATE_CLASS.IDLE
}

interface StoryTabProps {
  chapters: Chapter[]
  /** 没有角色时无法推进，提示先建角色 */
  characterCount: number
  onCreate: () => void
  onOpen: (chapter: Chapter) => void
}

export function StoryTab({ chapters, characterCount, onCreate, onOpen }: StoryTabProps) {
  if (characterCount === 0) {
    return (
      <Empty
        title="先创建角色才能开始剧情"
        hint="章节推进会调用每个角色做决策，没有角色就无从推进"
      />
    )
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-xs text-stone-500">
          推进章节会依次调用参与角色的决策模型，耗时随角色数增长，通常十几秒到一分钟。
        </p>
        <Button onClick={onCreate}>新建章节</Button>
      </div>

      {chapters.length === 0 ? (
        <Empty
          title="还没有章节"
          hint="新建第一章，写下开场事件，让角色自己动起来"
          action={<Button onClick={onCreate}>新建章节</Button>}
        />
      ) : (
        <ul className="grid gap-3">
          {chapters.map((chapter) => {
            const awaiting = chapter.state === 'USER_CHOICE'
            return (
              <li key={chapter.id}>
                <Button
                  variant="plain"
                  type="button"
                  onClick={() => onOpen(chapter)}
                  className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3 text-left transition hover:border-stone-400 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="shrink-0 text-xs tracking-widest text-stone-400">
                          第 {chapter.chapter_index} 章
                        </span>
                        <span className="truncate text-sm font-medium text-stone-800">
                          {chapter.title || '无题'}
                        </span>
                        {awaiting && (
                          <span className="shrink-0 rounded bg-violet-600 px-1.5 py-0.5 text-[10px] text-white">
                            待你选择
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-stone-500">
                        {chapter.summary || '尚未开始，点击进入并写下开场事件'}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded border px-2 py-0.5 text-[11px] ${stateClass(chapter.state)}`}
                    >
                      {stateLabel(chapter.state)}
                    </span>
                  </div>
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
