import { Field, Select, TextArea, TextInput } from '@/components/ui/Field'
import { TagInput } from '@/components/ui/TagInput'
import { EDITOR_GRID, EDITOR_SECTION, EDITOR_TAGS } from '@/constants/creator-theme'
import { GENRE_OPTIONS } from '@/constants/world'
import type { EditorSectionKey, WorldEditorForm } from './world-editor-model'

interface Props {
  form: WorldEditorForm
  onChange: <K extends keyof WorldEditorForm>(key: K, value: WorldEditorForm[K]) => void
  /** 只渲染某一节（创世殿分步用）；省略则整份表单一次呈现（世界设定用） */
  section?: EditorSectionKey
}

/**
 * 世界设定字段的唯一来源。
 *
 * 分步与整页两种呈现共用这里，避免字段定义复制两份；`section` 只做分区裁剪，
 * 不改变任何字段的校验与提交映射。
 */
export function WorldEditorFields({ form, onChange, section }: Props) {
  const genreOptions = GENRE_OPTIONS.some((option) => option.value === form.genre)
    ? GENRE_OPTIONS
    : [...GENRE_OPTIONS, { value: form.genre, label: form.genre || '未指定' }]

  const show = (key: EditorSectionKey) => !section || section === key

  return (
    <>
      {show('origin') && (
        <section className={EDITOR_SECTION}>
          {!section && <h2><span>壹</span> 世界本源</h2>}
          <div className={EDITOR_GRID}>
            <Field label="世界名称" hint="必填，最多 120 个字符">
              <TextInput
                value={form.name}
                onChange={(event) => onChange('name', event.target.value)}
                placeholder="为你的世界命名"
                required
                aria-required="true"
              />
            </Field>
            <Field label="世界题材">
              <Select
                tone="dark"
                options={genreOptions}
                value={form.genre}
                onChange={(event) => onChange('genre', event.target.value)}
              />
            </Field>
          </div>
          <Field label="世界简介">
            <TextArea
              rows={3}
              value={form.description}
              onChange={(event) => onChange('description', event.target.value)}
              placeholder="记下这个世界的起源与主要矛盾"
            />
          </Field>
        </section>
      )}

      {show('land') && (
        <section className={EDITOR_SECTION}>
          {!section && <h2><span>贰</span> 山河与文明</h2>}
          <div className={EDITOR_GRID}>
            <Field label="时代背景">
              <TextInput value={form.era} onChange={(event) => onChange('era', event.target.value)} placeholder="如：架空大唐" />
            </Field>
            <Field label="文化体系">
              <TextInput value={form.culture} onChange={(event) => onChange('culture', event.target.value)} placeholder="如：东方武侠" />
            </Field>
            <Field label="科技水平">
              <TextInput value={form.technologyLevel} onChange={(event) => onChange('technologyLevel', event.target.value)} placeholder="如：古代" />
            </Field>
            <Field label="力量体系">
              <TextInput value={form.powerType} onChange={(event) => onChange('powerType', event.target.value)} placeholder="如：武学" />
            </Field>
            <Field label="力量境界数">
              <TextInput type="number" min={0} step="any" value={form.powerLevel} onChange={(event) => onChange('powerLevel', event.target.value)} placeholder="如：九重境界填 9" />
            </Field>
          </div>
          <div className="mb-0">
            <Field label="地理环境" hint="输入地点后按回车或逗号添加">
              <TagInput
                value={form.geography}
                onChange={(value) => onChange('geography', value)}
                placeholder="长安、昆仑山、北境"
                className={EDITOR_TAGS}
              />
            </Field>
          </div>
        </section>
      )}

      {show('law') && (
        <section className={EDITOR_SECTION}>
          {!section && <h2><span>叁</span> 天地法则</h2>}
          <Field label="死亡规则">
            <TextArea rows={2} value={form.deathRule} onChange={(event) => onChange('deathRule', event.target.value)} placeholder="如：死亡角色无法复活" />
          </Field>
          <Field label="力量 / 禁忌规则">
            <TextArea rows={2} value={form.magicRule} onChange={(event) => onChange('magicRule', event.target.value)} placeholder="如：禁止使用现代科技" />
          </Field>
          <Field label="社会规则">
            <TextArea rows={2} value={form.socialRule} onChange={(event) => onChange('socialRule', event.target.value)} placeholder="如：皇权高于江湖" />
          </Field>
          {Object.entries(form.extraRules).map(([key, value]) => (
            <Field key={key} label={`自定义规则 · ${key}`}>
              <TextArea rows={2} value={value} onChange={(event) => onChange('extraRules', { ...form.extraRules, [key]: event.target.value })} />
            </Field>
          ))}
        </section>
      )}
    </>
  )
}
