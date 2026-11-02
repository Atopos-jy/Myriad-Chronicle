/**
 * 天机录：世界已提交的事实事件。
 *
 * 数据源是 events 表（`GET /worlds/{id}/events`），不再从
 * `chapters.context.reactions` 反推。角色行动由 advance 写入事件的
 * `result.reactions`，因此事件与行动同源、可追溯。
 *
 * 被规则拒绝的请求属审计记录，后端默认不放进事实流，本页也不展示。
 */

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
import { EVENT_TYPE_LABEL } from '@/types/domain'
import { eventRecords, type EventRecord } from '@/utils/worldPresentation'

/** 展示类型下拉：只列事实类型，审计类型不在此出现 */
const EVENT_TYPE_OPTIONS = [
  { value: '', label: '全部类型' },
  ...Object.entries(EVENT_TYPE_LABEL).map(([value, label]) => ({ value, label })),
]

const ACTION_LINE =
  'mt-1 mb-0 text-[12px] leading-[1.8] text-[#9fa8a2] [&_b]:font-normal [&_b]:text-[#c9bba2]'

export function WorldEventsPage() {
  const { chapters, characters, events } = useWorldWorkspace()
  const [query, setQuery] = useState('')
  const [name, setName] = useState('')
  const [type, setType] = useState('')
  const [selected, setSelected] = useState<EventRecord | null>(null)

  const records = useMemo(
    () => eventRecords(events, chapters, characters),
    [events, chapters, characters],
  )

  const visible = records.filter((record) => {
    if (type && record.type !== type) return false
    if (name && !record.participants.includes(name)) return false
    const keyword = query.trim().toLowerCase()
    if (!keyword) return true
    const haystack = [
      record.description,
      record.chapterTitle ?? '',
      ...record.participants,
      ...record.reactions.map((reaction) => `${reaction.character_name} ${reaction.action}`),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(keyword)
  })

  const names = characters.map((character) => character.name)
  const filtering = Boolean(query || name || type)
  const clearFilters = () => {
    setQuery('')
    setName('')
    setType('')
  }

  return (
    <PageContainer className="py-9 max-[760px]:py-[27px]">
      <header className={WORKSPACE_PAGE_HEADING}>
        <p className={CREATOR_EYEBROW}>THE RECORD OF CAUSE AND EFFECT</p>
        <h2>天机录</h2>
        <p>众生每一次行动，都留下因果的痕迹。</p>
      </header>

      <p className={WORKSPACE_SOURCE_NOTE}>
        记录读取自世界事件表：每条事件含发生描述、参与者与登记时间，角色行动随事件一并保存。
        保存时间为服务器时间，不是世界历法；被规则拒绝的请求属审计记录，不在此列出。
      </p>

      <div className={WORKSPACE_EVENT_FILTERS}>
        <div className={CREATOR_SEARCH}>
          <Search size={16} aria-hidden />
          <TextInput
            unstyled
            aria-label="搜索事件"
            value={query}
            placeholder="搜索事件、人物或行动内容…"
            onChange={(e) => setQuery(e.target.value)}
            className={CREATOR_SEARCH_INPUT}
          />
        </div>
        <Select
          tone="dark"
          unstyled
          className={CREATOR_SELECT}
          aria-label="按参与者筛选"
          options={[{ label: '全部人物', value: '' }, ...names.map((value) => ({ label: value, value }))]}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Select
          tone="dark"
          unstyled
          className={CREATOR_SELECT}
          aria-label="按事件类型筛选"
          options={EVENT_TYPE_OPTIONS}
          value={type}
          onChange={(e) => setType(e.target.value)}
        />
        <span>共 {visible.length} 条事实记录</span>
      </div>

      {visible.length ? (
        <ol className={WORKSPACE_EVENT_LIST}>
          {visible.map((record) => (
            <li key={record.id}>
              <span className={WORKSPACE_EVENT_MARKER}>
                <ScrollText size={17} aria-hidden />
              </span>
              <div>
                <small>
                  {record.chapterTitle ?? '未关联章节'} ·{' '}
                  {EVENT_TYPE_LABEL[record.type] ?? record.type} ·{' '}
                  {new Date(record.recordedAt).toLocaleDateString('zh-CN')}
                </small>
                <h3>{record.description}</h3>
                <p>参与者：{record.participants.join('、') || '未登记'}</p>
                {record.reactions.length > 0 && (
                  <p className={ACTION_LINE}>
                    {record.reactions
                      .slice(0, 2)
                      .map((reaction) => `${reaction.character_name}：${reaction.action}`)
                      .join(' · ')}
                    {record.reactions.length > 2 && ` 等 ${record.reactions.length} 次行动`}
                  </p>
                )}
              </div>
              <Button
                variant="plain"
                className={`${CREATOR_OUTLINE_BUTTON} mt-[15px] whitespace-nowrap max-[760px]:mt-0`}
                onClick={() => setSelected(record)}
                aria-label={`查看${record.description}的记录`}
              >
                <Eye size={14} aria-hidden /> 查看记录
              </Button>
            </li>
          ))}
        </ol>
      ) : (
        <div className={CREATOR_EMPTY}>
          <ScrollText size={30} aria-hidden />
          <p>{records.length ? '没有符合条件的事实记录' : '因果未起，尚无已记录的世界事件'}</p>
          {filtering && (
            <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} onClick={clearFilters}>
              清除事件筛选
            </Button>
          )}
        </div>
      )}

      {selected && (
        <Modal
          open
          title="事件记录"
          subtitle={selected.chapterTitle ?? '未关联章节'}
          onClose={() => setSelected(null)}
          footer={<Button onClick={() => setSelected(null)}>关闭记录</Button>}
        >
          <div className="space-y-4 text-sm leading-7 text-stone-700">
            <div>
              <p className="m-0 text-xs text-stone-500">
                {EVENT_TYPE_LABEL[selected.type] ?? selected.type} · 参与者：
                {selected.participants.join('、') || '未登记'}
              </p>
              <p className="mt-1 mb-0">{selected.description}</p>
            </div>

            {selected.reactions.length > 0 ? (
              <div>
                <p className="mb-2 text-xs text-stone-500">
                  参与角色的行动（{selected.reactions.length} 次）
                </p>
                <ul className="m-0 list-none space-y-2.5 p-0">
                  {selected.reactions.map((reaction, index) => (
                    <li
                      key={`${reaction.character_id}-${index}`}
                      className="rounded border border-stone-200 p-3"
                    >
                      <p className="m-0 text-xs text-stone-500">{reaction.character_name}</p>
                      <p className="mt-1 mb-0 whitespace-pre-wrap">{reaction.action}</p>
                      {reaction.dialogue && (
                        <p className="mt-1.5 mb-0 text-xs text-stone-600">
                          「{reaction.dialogue}」
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-xs text-stone-500">该事件尚未记录角色行动。</p>
            )}

            <p className="text-xs text-stone-500">
              记录保存时间：{new Date(selected.recordedAt).toLocaleString('zh-CN')}（非世界历法时间）
            </p>
          </div>
        </Modal>
      )}
    </PageContainer>
  )
}
