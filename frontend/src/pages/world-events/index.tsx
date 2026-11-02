import { useMemo, useState } from 'react'
import { Eye, Search, ScrollText } from 'lucide-react'

import { PageContainer } from '@/components/ui/PageContainer'
import { Button } from '@/components/ui/Button'
import { Select, TextInput } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import {
  CREATOR_EMPTY,
  CREATOR_EYEBROW,
  CREATOR_OUTLINE_BUTTON,
  CREATOR_SEARCH,
  CREATOR_SEARCH_INPUT,
  CREATOR_SELECT,
  WORKSPACE_EVENT_FILTERS,
  WORKSPACE_EVENT_LIST,
  WORKSPACE_EVENT_MARKER,
  WORKSPACE_PAGE_HEADING,
  WORKSPACE_SOURCE_NOTE,
} from '@/constants/creator-theme'
import { useWorldWorkspace } from '@/layouts/world-workspace-context'
import { recordedEvents, type RecordedEvent } from '@/utils/worldPresentation'

/** 天机录：从章节里汇总人物行动，作为世界事件的最简来源。 */
export function WorldEventsPage() {
  const { chapters, characters, world } = useWorldWorkspace()
  const [query, setQuery] = useState('')
  const [name, setName] = useState('')
  const [selected, setSelected] = useState<RecordedEvent | null>(null)
  const events = useMemo(() => recordedEvents(chapters), [chapters])

  const visible = events.filter(
    (event) =>
      (!name || event.title === name) &&
      `${event.title} ${event.text}`.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const names = Array.from(new Set([...characters.map((c) => c.name), ...events.map((e) => e.title)]))

  return (
    <PageContainer className="py-9 max-[760px]:py-[27px]">
      <header className={WORKSPACE_PAGE_HEADING}>
        <p className={CREATOR_EYEBROW}>THE RECORD OF CAUSE AND EFFECT</p>
        <h2>天机录</h2>
        <p>众生每一次行动，都留下因果的痕迹。</p>
      </header>

      <p className={WORKSPACE_SOURCE_NOTE}>
        当前展示已有章节中保存的人物行动，不包含独立角色行动等完整世界事件；完整事件流将在后端接口接入后补充。
      </p>

      <div className={WORKSPACE_EVENT_FILTERS}>
        <div className={CREATOR_SEARCH}>
          <Search size={16} aria-hidden />
          <TextInput
            unstyled
            aria-label="搜索事件"
            value={query}
            placeholder="搜索人物或行动内容…"
            onChange={(e) => setQuery(e.target.value)}
            className={CREATOR_SEARCH_INPUT}
          />
        </div>
        <Select
        tone="dark"
          unstyled
          className={CREATOR_SELECT}
          aria-label="按事件人物筛选"
          options={[
            { label: '全部人物', value: '' },
            ...names.map((value) => ({ label: value, value })),
          ]}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <span>共 {visible.length} 条行动记录</span>
      </div>

      {visible.length ? (
        <ol className={WORKSPACE_EVENT_LIST}>
          {visible.map((event) => (
            <li key={event.id}>
              <span className={WORKSPACE_EVENT_MARKER}>
                <ScrollText size={17} aria-hidden />
              </span>
              <div>
                <small>
                  {chapters.find((c) => c.id === event.chapterId)?.title || '未命名章节'} ·{' '}
                  {new Date(event.date).toLocaleDateString('zh-CN')}
                </small>
                <h3>{event.title}</h3>
                <p>{event.text}</p>
              </div>
              <Button
                variant="plain"
                className={`${CREATOR_OUTLINE_BUTTON} mt-[15px] whitespace-nowrap max-[760px]:mt-0`}
                onClick={() => setSelected(event)}
                aria-label={`查看${event.title}的行动`}
              >
                <Eye size={14} aria-hidden /> 查看记录
              </Button>
            </li>
          ))}
        </ol>
      ) : (
        <div className={CREATOR_EMPTY}>
          <ScrollText size={30} aria-hidden />
          <p>
            {events.length ? '没有符合条件的行动记录' : '因果未起，尚无已保存的行动记录'}
          </p>
          {events.length > 0 && (
            <Button
              variant="plain"
              className={CREATOR_OUTLINE_BUTTON}
              onClick={() => {
                setQuery('')
                setName('')
              }}
            >
              清除事件筛选
            </Button>
          )}
        </div>
      )}

      {selected && (
        <Modal
          open
          title={`${selected.title} · 行动记录`}
          subtitle={`来源世界：${world.name}`}
          onClose={() => setSelected(null)}
          footer={<Button onClick={() => setSelected(null)}>关闭记录</Button>}
        >
          <div className="space-y-4 text-sm leading-7 text-stone-700">
            <p>{selected.text}</p>
            <p className="text-xs text-stone-500">
              关联章节：{chapters.find((c) => c.id === selected.chapterId)?.title || '未命名章节'}
            </p>
            <p className="text-xs text-stone-500">
              记录保存时间：{new Date(selected.date).toLocaleString('zh-CN')}（非世界历法时间）
            </p>
          </div>
        </Modal>
      )}
    </PageContainer>
  )
}

