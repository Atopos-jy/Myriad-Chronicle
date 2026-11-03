import type { FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import {
  CREATOR_GOLD_BUTTON,
  EDITOR_FOOTER,
  EDITOR_FORM,
} from '@/constants/creator-theme'
import type { World, WorldCreateInput } from '@/types/domain'

import { useWorldEditorForm } from './use-world-editor-form'
import { WorldEditorFields } from './WorldEditorFields'

interface Props {
  initialWorld?: World
  submitLabel: string
  onSubmit: (input: WorldCreateInput) => Promise<World>
  onSaved: (world: World) => void
}

/** 一次呈现全部字段的编辑表单：世界设定页与其它整页编辑场景使用。 */
export function WorldEditor(props: Props) {
  // 仅在世界身份变化时重建草稿，后台刷新不会覆盖尚未保存的输入。
  return <WorldEditorFormView key={props.initialWorld?.id ?? 'new'} {...props} />
}

function WorldEditorFormView({ initialWorld, submitLabel, onSubmit, onSaved }: Props) {
  const { form, change, commit, submitting, error, saved } = useWorldEditorForm({
    initialWorld,
    onSubmit,
    onSaved,
  })

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void commit()
  }

  return (
    <form className={EDITOR_FORM} onSubmit={submit} noValidate>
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
