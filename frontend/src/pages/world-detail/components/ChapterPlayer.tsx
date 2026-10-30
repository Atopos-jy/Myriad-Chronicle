/**
 * 章节播放器：按章节状态渲染不同视图。
 *
 * IDLE → 写开场事件并推进；USER_CHOICE → 展示角色反应与选项；
 * CHAPTER_END → 展示总结与结算。中间状态支持继续推进（后端 advance 幂等）。
 *
 * 推进是真实模型调用，单角色约数秒、多角色线性叠加，
 * 因此按钮必须禁用并有可见的计时反馈，否则用户会重复点击。
 */

import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Field, TextArea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { storyApi } from '@/services/story'
import {
  CHAPTER_STATE_LABEL,
  type Chapter,
  type ChapterState,
  type CharacterReaction,
  type StoryOption,
} from '@/types/domain'

/** context 是自由结构，逐字段兜底读取，避免脏数据把页面打崩 */
function readString(context: Record<string, unknown>, key: string): string {
  const value = context[key]
  return typeof value === 'string' ? value : ''
}

function readReactions(context: Record<string, unknown>): CharacterReaction[] {
  const value = context.reactions
  return Array.isArray(value) ? (value as CharacterReaction[]) : []
}

function readOptions(context: Record<string, unknown>): StoryOption[] {
  const value = context.pending_options
  return Array.isArray(value) ? (value as StoryOption[]) : []
}

function readChoice(context: Record<string, unknown>): StoryOption | null {
  const value = context.choice
  if (!value || typeof value !== 'object') return null
  const candidate = value as Partial<StoryOption>
  return typeof candidate.label === 'string'
    ? { id: String(candidate.id ?? ''), label: candidate.label, action: String(candidate.action ?? '') }
    : null
}

function readEffect(context: Record<string, unknown>): Record<string, unknown> | null {
  const value = context.effect
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
}

function stateLabel(state: string): string {
  return CHAPTER_STATE_LABEL[state as ChapterState] ?? state
}

/** 角色反应列表：行动是主体，对白与推理作为补充 */
function ReactionList({ reactions }: { reactions: CharacterReaction[] }) {
  if (reactions.length === 0) return null
  return (
    <ul className="space-y-3">
      {reactions.map((reaction) => (
        <li
          key={`${reaction.character_id}-${reaction.action.slice(0, 12)}`}
          className="rounded-lg border border-stone-200 bg-stone-50/70 p-3"
        >
          <p className="text-xs tracking-wider text-stone-400">{reaction.character_name}</p>
          <p className="mt-1 text-sm leading-6 text-stone-800">{reaction.action}</p>
          {reaction.dialogue && (
            <p className="mt-2 border-l-2 border-stone-300 pl-2 text-sm leading-6 text-stone-600 italic">
              「{reaction.dialogue}」
            </p>
          )}
          {reaction.reasoning && (
            <p className="mt-1.5 text-[11px] leading-5 text-stone-400">
              动机：{reaction.reasoning}
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}

interface ChapterPlayerProps {
  chapter: Chapter
  /** 本次参与的活跃角色数，仅用于提示 */
  activeCharacters: number
  onClose: () => void
  /** 章节状态或内容变化后回传给列表 */
  onChanged: (chapter: Chapter) => void
}

export function ChapterPlayer({
  chapter,
  activeCharacters,
  onClose,
  onChanged,
}: ChapterPlayerProps) {
  const [current, setCurrent] = useState<Chapter>(chapter)
  const [eventText, setEventText] = useState(() => readString(chapter.context, 'event_text'))
  const [requireChoice, setRequireChoice] = useState(true)
  const [advancing, setAdvancing] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const busy = advancing || choosing

  // 计时只用于反馈等待时长；重置放在点击处，避免在 effect 里同步 setState
  useEffect(() => {
    if (!advancing) return
    const timer = setInterval(() => setElapsed((n) => n + 1), 1000)
    return () => clearInterval(timer)
  }, [advancing])

  const reactions = readReactions(current.context)
  const options = readOptions(current.context)
  const choice = readChoice(current.context)
  const effect = readEffect(current.context)
  const eventDescription = readString(current.context, 'event_text')

  const handleAdvance = async () => {
    if (advancing) return
    setElapsed(0)
    setAdvancing(true)
    setError(null)
    try {
      const result = await storyApi.advance(current.id, {
        event: eventText.trim() || undefined,
        require_choice: requireChoice,
      })
      setCurrent(result.chapter)
      onChanged(result.chapter)
    } catch (e) {
      setError(e instanceof Error ? e.message : '推进失败')
    } finally {
      setAdvancing(false)
    }
  }

  const handleChoose = async (optionId: string) => {
    if (choosing) return
    setChoosing(true)
    setError(null)
    try {
      const result = await storyApi.choose(current.id, optionId)
      setCurrent(result.chapter)
      onChanged(result.chapter)
    } catch (e) {
      setError(e instanceof Error ? e.message : '提交选择失败')
    } finally {
      setChoosing(false)
    }
  }

  const isIdle = current.state === 'IDLE'
  const awaitingChoice = current.state === 'USER_CHOICE'
  const ended = current.state === 'CHAPTER_END'

  return (
    <Modal
      open
      title={`第 ${current.chapter_index} 章 · ${current.title || '无题'}`}
      subtitle={`当前状态：${stateLabel(current.state)}`}
      onClose={busy ? () => undefined : onClose}
      footer={
        <>
          <Button variant="ghost" type="button" onClick={onClose} disabled={busy}>
            {ended ? '关闭' : '稍后再来'}
          </Button>
          {!awaitingChoice && !ended && (
            <Button type="button" loading={advancing} onClick={() => void handleAdvance()}>
              {isIdle ? '开始本章' : '继续推进'}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        {/* 开场事件：仅在 IDLE 时可写，开始后只读展示 */}
        {isIdle ? (
          <>
            <Field
              label="开场事件"
              hint="描述这一章开场发生了什么；留空则用「第 N 章开始」占位"
            >
              <TextArea
                value={eventText}
                onChange={(e) => setEventText(e.target.value)}
                rows={4}
                placeholder="如：雨夜，黑衣人撞开驿馆的门，屋内的两人同时抬头。"
                disabled={busy}
              />
            </Field>
            <div className="space-y-2">
              <Checkbox
                checked={requireChoice}
                onCheckedChange={setRequireChoice}
                label="角色行动后停下来，由我选择如何介入"
                disabled={busy}
              />
              <p className="text-[11px] leading-5 text-stone-400">
                不勾选则一路推进到章节结束。参与角色为全部活跃角色（当前 {activeCharacters} 位），
                每位都会调用一次模型。
              </p>
            </div>
          </>
        ) : (
          <div className="rounded-lg border border-stone-200 bg-white p-3">
            <p className="text-xs tracking-wider text-stone-400">本章事件</p>
            <p className="mt-1 text-sm leading-6 text-stone-700">
              {eventDescription || '（未记录事件描述）'}
            </p>
          </div>
        )}

        {/* 推进中的等待反馈：让用户知道在跑模型，而不是卡死了 */}
        {advancing && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            正在依次调用角色决策，已等待 {elapsed} 秒。角色越多越久，请勿重复提交。
          </div>
        )}

        {error && (
          <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* 角色反应 */}
        {reactions.length > 0 && (
          <section>
            <h3 className="mb-2 text-xs tracking-widest text-stone-400">角色行动</h3>
            <ReactionList reactions={reactions} />
          </section>
        )}

        {/* 等待选择 */}
        {awaitingChoice && (
          <section>
            <h3 className="mb-2 text-xs tracking-widest text-stone-400">你要怎么做</h3>
            <div className="grid gap-2">
              {options.map((option) => (
                <Button
                  key={option.id}
                  variant="ghost"
                  type="button"
                  loading={choosing}
                  disabled={busy}
                  onClick={() => void handleChoose(option.id)}
                  className="!justify-start !py-2.5 text-left"
                >
                  <span className="mr-2 text-stone-400">{option.id}</span>
                  {option.label}
                </Button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-stone-400">选定后本章立即结算并结束。</p>
          </section>
        )}

        {/* 章节结束：总结与结算 */}
        {ended && (
          <section className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
            <h3 className="text-xs tracking-widest text-emerald-700">本章结束</h3>
            <p className="mt-2 text-sm leading-6 text-stone-700">
              {current.summary || '（未生成总结）'}
            </p>
            {choice && (
              <p className="mt-2 text-xs text-stone-500">你的选择：{choice.label}</p>
            )}
            {effect && typeof effect.trust_delta === 'number' && effect.trust_delta !== 0 && (
              <p className="mt-1 text-xs text-stone-500">
                关系信任度 {effect.trust_delta > 0 ? '+' : ''}
                {effect.trust_delta}，影响 {String(effect.relationships_updated ?? 0)} 条关系
              </p>
            )}
          </section>
        )}
      </div>
    </Modal>
  )
}
