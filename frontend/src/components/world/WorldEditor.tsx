import { useRef, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import {
  CREATOR_GOLD_BUTTON,
  EDITOR_FOOTER,
  EDITOR_FORM,
} from '@/constants/creator-theme'
import type { World, WorldCreateInput } from '@/types/domain'

import { WorldEditorFields } from './WorldEditorFields'
import { validateWorldEditor, worldEditorForm, worldEditorInput, type WorldEditorForm } from './world-editor-model'

interface Props {
  initialWorld?: World
  submitLabel: string
  onSubmit: (input: WorldCreateInput) => Promise<World>
  onSaved: (world: World) => void
}

export function WorldEditor(props: Props) {
  // 仅在世界身份变化时重建草稿，后台刷新不会覆盖尚未保存的输入。
  return <WorldEditorFormView key={props.initialWorld?.id ?? 'new'} {...props} />
}

function WorldEditorFormView({ initialWorld, submitLabel, onSubmit, onSaved }: Props) {
  const [form, setForm] = useState(() => worldEditorForm(initialWorld))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const submittingRef = useRef(false)

  const change = <K extends keyof WorldEditorForm>(key: K, value: WorldEditorForm[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    setSaved(false)
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submittingRef.current) return
    const validation = validateWorldEditor(form)
    setError(validation)
    setSaved(false)
    if (validation) return
    submittingRef.current = true
    setSubmitting(true)
    try {
      const world = await onSubmit(worldEditorInput(form, initialWorld))
      setSaved(true)
      onSaved(world)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '保存失败，请稍后重试')
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <form className={EDITOR_FORM} onSubmit={(event) => void submit(event)} noValidate>
      <fieldset disabled={submitting}>
        <WorldEditorFields form={form} onChange={change} />
      </fieldset>
      <footer className={EDITOR_FOOTER}>
        <div aria-live="polite">
          {error && (
            <p className="text-[13px] leading-[1.8] text-[#f2a39a] wrap-anywhere" role="alert">
              {error}
            </p>
          )}
          {saved && <p className="text-[13px] text-[#bed0a8]" role="status">世界设定已保存</p>}
        </div>
        <Button type="submit" loading={submitting} className={CREATOR_GOLD_BUTTON}>
          {submitLabel}
        </Button>
      </footer>
    </form>
  )
}
