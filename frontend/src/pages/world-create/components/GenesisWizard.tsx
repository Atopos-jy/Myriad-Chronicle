/**
 * 创世殿的分步创建。
 *
 * 草稿只在页面内存里：没有草稿接口，刷新即丢，提交仍是最后一步一次 POST。
 * 这是刻意的取舍 —— 与其把表单草稿塞进 localStorage（会留下跨账号残留和
 * 「草稿被谁清掉了」的疑问），不如把边界说清：中途离开就重填。
 *
 * 步骤与字段的对应关系由 `GENESIS_STEPS` + `WorldEditorFields` 的 `step` 决定，
 * 这里只负责推进、回退与最后一步的复核呈现。
 */

import { useState } from 'react'
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { useWorldEditorForm } from '@/components/world/use-world-editor-form'
import { validateWorldEditorSection } from '@/components/world/world-editor-model'
import { WorldEditorFields } from '@/components/world/WorldEditorFields'
import {
  CREATOR_GOLD_BUTTON,
  CREATOR_OUTLINE_BUTTON,
  EDITOR_FOOTER,
  EDITOR_FORM,
} from '@/constants/creator-theme'
import type { World, WorldCreateInput } from '@/types/domain'

import { GenesisSummary } from './GenesisSummary'
import { GENESIS_STEPS, isFormStep } from '../steps'

interface Props {
  onSubmit: (input: WorldCreateInput) => Promise<World>
  onSaved: (world: World) => void
}

const STEP_NAV = 'grid grid-cols-4 gap-px overflow-hidden rounded-[4px] border border-[#c9a66e2e] bg-[#c9a66e1f] max-[760px]:grid-cols-2'

const STEP_BASE =
  'flex flex-col gap-1 bg-[#0c151a] px-4 py-3 text-left transition ' +
  '[&>span]:text-[9px] [&>span]:tracking-[2px] [&>span]:text-[#7f8b86] ' +
  '[&>strong]:text-[13px] [&>strong]:font-normal [&>strong]:tracking-[2px]'

export function GenesisWizard({ onSubmit, onSaved }: Props) {
  const { form, change, commit, submitting, error, setError } = useWorldEditorForm({
    onSubmit,
    onSaved,
  })
  const [index, setIndex] = useState(0)

  const step = GENESIS_STEPS[index]
  // null 表示最后一步复核：那一步不渲染字段，只读呈现。
  const section = isFormStep(step.key) ? step.key : null
  const isFirst = index === 0

  /** 前进必须过当前步的校验；回退不校验，已填内容也不会丢。 */
  const next = () => {
    const problem = isFormStep(step.key) ? validateWorldEditorSection(form, step.key) : null
    setError(problem)
    if (problem) return
    setIndex((current) => Math.min(current + 1, GENESIS_STEPS.length - 1))
  }

  const back = () => {
    setError(null)
    setIndex((current) => Math.max(current - 1, 0))
  }

  const submit = () => {
    void commit()
  }

  return (
    <form
      className={EDITOR_FORM}
      onSubmit={(event) => {
        event.preventDefault()
        if (section) next()
        else submit()
      }}
      noValidate
    >
      <ol className={STEP_NAV} aria-label="创世步骤">
        {GENESIS_STEPS.map((item, position) => {
          const state = position === index ? 'current' : position < index ? 'done' : 'todo'
          const reached = position < index
          return (
            <li key={item.key} className="contents">
              <button
                type="button"
                className={`${STEP_BASE} ${
                  state === 'current'
                    ? 'shadow-[inset_0_-2px_0_#d9b783] [&>strong]:text-[#f0e6d3]'
                    : state === 'done'
                      ? 'hover:bg-[#141f25] [&>strong]:text-[#c8b795]'
                      : '[&>strong]:text-[#6f7a76]'
                } ${reached ? 'cursor-pointer' : 'cursor-default'}`}
                // 只允许回看走过的步骤：前进一定要经过当前步的校验
                disabled={!reached && state !== 'current'}
                aria-current={state === 'current' ? 'step' : undefined}
                onClick={() => {
                  if (!reached) return
                  setError(null)
                  setIndex(position)
                }}
              >
                <span>
                  {`${'壹贰叁肆'[position] ?? position + 1} · `}
                  {state === 'done' ? '已完成' : state === 'current' ? '填写中' : '待填写'}
                </span>
                <strong>{item.title}</strong>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="mt-6">
        {section ? (
          <fieldset disabled={submitting} className="m-0 min-w-0 border-0 p-0">
            <WorldEditorFields form={form} onChange={change} section={section} />
            <p className="m-0 mt-5 flex items-center gap-2 text-[11px] text-[#8e9a95]">
              <Sparkles size={12} aria-hidden /> {step.hint}
            </p>
          </fieldset>
        ) : (
          <GenesisSummary form={form} />
        )}
      </div>

      <footer className={EDITOR_FOOTER}>
        <div aria-live="polite">
          {error && (
            <p className="m-0 text-[13px] leading-[1.8] text-[#f2a39a] wrap-anywhere" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3 max-[600px]:flex-col max-[600px]:items-stretch">
          {!isFirst && (
            <Button
              type="button"
              variant="plain"
              className={CREATOR_OUTLINE_BUTTON}
              disabled={submitting}
              onClick={back}
            >
              <ArrowLeft size={14} aria-hidden /> 上一步
            </Button>
          )}
          {section ? (
            <Button type="submit" className={CREATOR_OUTLINE_BUTTON}>
              下一步 <ArrowRight size={14} aria-hidden />
            </Button>
          ) : (
            <Button type="button" loading={submitting} className={CREATOR_GOLD_BUTTON} onClick={submit}>
              开辟世界
            </Button>
          )}
        </div>
      </footer>
    </form>
  )
}
