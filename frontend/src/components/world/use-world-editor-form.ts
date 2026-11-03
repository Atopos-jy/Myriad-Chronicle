/**
 * 世界设定表单的运行时状态：草稿、改动、提交。
 *
 * 抽成 hook 是因为「整页编辑」（世界设定）与「分步创建」（创世殿）共用同一份
 * 字段模型和提交逻辑，只是呈现方式不同；组件里再复制一遍校验与提交容易走样。
 *
 * 草稿只存在内存里，没有草稿接口：分步创建过程中刷新会丢，这是当前实现的
 * 真实边界，不用 localStorage 掩盖。
 */

import { useRef, useState } from 'react'

import type { World, WorldCreateInput } from '@/types/domain'

import {
  validateWorldEditor,
  worldEditorForm,
  worldEditorInput,
  type WorldEditorForm,
} from './world-editor-model'

interface Params {
  initialWorld?: World
  onSubmit: (input: WorldCreateInput) => Promise<World>
  onSaved: (world: World) => void
}

export function useWorldEditorForm({ initialWorld, onSubmit, onSaved }: Params) {
  const [form, setForm] = useState<WorldEditorForm>(() => worldEditorForm(initialWorld))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const submittingRef = useRef(false)

  const change = <K extends keyof WorldEditorForm>(key: K, value: WorldEditorForm[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    setSaved(false)
  }

  /**
   * 提交整份草稿：先跑完整校验，再做一次请求。
   *
   * 返回是否成功，供分步界面决定要不要跳转；失败时错误留在 `error` 上。
   * 用 ref 拦住连点，避免重复创建世界。
   */
  const commit = async (): Promise<boolean> => {
    if (submittingRef.current) return false
    const validation = validateWorldEditor(form)
    setError(validation)
    setSaved(false)
    if (validation) return false

    submittingRef.current = true
    setSubmitting(true)
    try {
      onSaved(await onSubmit(worldEditorInput(form, initialWorld)))
      setSaved(true)
      return true
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '保存失败，请稍后重试')
      return false
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return { form, change, commit, submitting, error, saved, setError }
}
