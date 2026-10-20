/** 新建世界弹窗：基础信息 + 世界设定 + 世界规则三段式表单。 */

import { useState } from 'react'

import { Button } from '../ui/Button'
import { Field, Select, TextArea, TextInput } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { TagInput } from '../ui/TagInput'
import { worldsApi } from '../../services/worlds'
import type { World, WorldCreateInput } from '../../types/domain'

const GENRE_OPTIONS = [
  { value: 'wuxia', label: '武侠' },
  { value: 'scifi', label: '科幻' },
  { value: 'fantasy', label: '奇幻' },
  { value: 'history', label: '历史' },
]

function emptyForm() {
  return {
    name: '',
    description: '',
    genre: 'wuxia',
    era: '',
    geography: [] as string[],
    culture: '',
    technologyLevel: '',
    powerType: '',
    powerLevel: '',
    deathRule: '',
    magicRule: '',
    socialRule: '',
  }
}

type Form = ReturnType<typeof emptyForm>

interface Props {
  open: boolean
  onClose: () => void
  onCreated: (world: World) => void
}

export function WorldCreateDialog({ open, onClose, onCreated }: Props) {
  const [form, setForm] = useState<Form>(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const reset = () => {
    setForm(emptyForm())
    setError(null)
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setError('请填写世界名称')
      return
    }
    setSubmitting(true)
    setError(null)

    // 规则留空则不写入，避免库里堆一堆空字符串键
    const rules: Record<string, string> = {}
    if (form.deathRule.trim()) rules.death_rule = form.deathRule.trim()
    if (form.magicRule.trim()) rules.magic_rule = form.magicRule.trim()
    if (form.socialRule.trim()) rules.social_rule = form.socialRule.trim()

    const payload: WorldCreateInput = {
      name: form.name.trim(),
      description: form.description.trim(),
      genre: form.genre,
      setting: {
        era: form.era.trim(),
        geography: form.geography,
        culture: form.culture.trim(),
        technology_level: form.technologyLevel.trim(),
        power_system: {
          type: form.powerType.trim(),
          level: Number(form.powerLevel) || 0,
        },
      },
      rules,
    }

    try {
      const world = await worldsApi.create(payload)
      onCreated(world)
      reset()
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="新建世界"
      subtitle="设定世界的时代、地理与运行规则"
      onClose={() => {
        reset()
        onClose()
      }}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              reset()
              onClose()
            }}
          >
            取消
          </Button>
          <Button loading={submitting} onClick={() => void handleSubmit()}>
            创建
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <Field label="世界名称">
            <TextInput
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="如：神仙不渡"
              autoFocus
            />
          </Field>
          <Field label="世界类型">
            <Select
              options={GENRE_OPTIONS}
              value={form.genre}
              onChange={(e) => set('genre', e.target.value)}
            />
          </Field>
        </div>

        <Field label="世界简介">
          <TextArea
            rows={3}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="这个世界在讲什么？主要矛盾是什么？"
          />
        </Field>

        <section className="rounded border border-stone-200 bg-stone-50/60 p-4">
          <h3 className="mb-3 text-xs tracking-wider text-stone-500">世界设定</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="时代背景">
              <TextInput
                value={form.era}
                onChange={(e) => set('era', e.target.value)}
                placeholder="架空大唐"
              />
            </Field>
            <Field label="文化体系">
              <TextInput
                value={form.culture}
                onChange={(e) => set('culture', e.target.value)}
                placeholder="东方武侠"
              />
            </Field>
            <Field label="科技水平">
              <TextInput
                value={form.technologyLevel}
                onChange={(e) => set('technologyLevel', e.target.value)}
                placeholder="古代"
              />
            </Field>
            <Field label="力量体系">
              <div className="flex gap-2">
                <TextInput
                  value={form.powerType}
                  onChange={(e) => set('powerType', e.target.value)}
                  placeholder="武学"
                />
                <TextInput
                  type="number"
                  min={1}
                  value={form.powerLevel}
                  onChange={(e) => set('powerLevel', e.target.value)}
                  placeholder="境界数"
                  className="w-24"
                />
              </div>
            </Field>
          </div>
          <div className="mt-4">
            <Field label="地理环境" hint="回车输入多个地点">
              <TagInput
                value={form.geography}
                onChange={(next) => set('geography', next)}
                placeholder="长安、昆仑山、北境"
              />
            </Field>
          </div>
        </section>

        <section className="rounded border border-stone-200 bg-stone-50/60 p-4">
          <h3 className="mb-3 text-xs tracking-wider text-stone-500">世界规则（选填）</h3>
          <div className="space-y-4">
            <Field label="死亡规则">
              <TextInput
                value={form.deathRule}
                onChange={(e) => set('deathRule', e.target.value)}
                placeholder="死亡角色无法复活"
              />
            </Field>
            <Field label="力量 / 禁忌规则">
              <TextInput
                value={form.magicRule}
                onChange={(e) => set('magicRule', e.target.value)}
                placeholder="禁止使用现代科技"
              />
            </Field>
            <Field label="社会规则">
              <TextInput
                value={form.socialRule}
                onChange={(e) => set('socialRule', e.target.value)}
                placeholder="皇权高于江湖"
              />
            </Field>
          </div>
        </section>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </Modal>
  )
}
