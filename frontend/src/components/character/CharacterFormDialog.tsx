/**
 * 角色表单弹窗：新建 / 编辑角色，覆盖 spec 定义的七模块状态。
 * identity / personality / behavior_rules / goals / emotion_state 一次提交，
 * 后端按对象整体覆盖，因此「表单即对象」，无需做增量 diff。
 */

import { useState } from 'react'

import { ConditionalRulesEditor } from './ConditionalRulesEditor'
import { GoalEditor } from './GoalEditor'
import { Button } from '../ui/Button'
import { Field, Select, TextArea, TextInput } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { TagInput } from '../ui/TagInput'
import { charactersApi } from '../../services/characters'
import type {
  BehaviorRules,
  Character,
  CharacterIdentity,
  CharacterPersonality,
  EmotionState,
  Goal,
} from '../../types/domain'

const STATUS_OPTIONS = [
  { value: 'active', label: '活跃' },
  { value: 'frozen', label: '冻结' },
  { value: 'deleted', label: '已删除' },
]

const DURATION_OPTIONS = [
  { value: '', label: '未指定' },
  { value: '瞬时', label: '瞬时' },
  { value: '短期', label: '短期' },
  { value: '长期', label: '长期' },
]

/** 表单里的运行时状态：只保留可编辑字段，character_id / updated_at 由后端维护 */
interface RuntimeForm {
  health: number
  location: string
}

interface Form {
  name: string
  status: string
  identity: CharacterIdentity
  personality: CharacterPersonality
  behavior_rules: BehaviorRules
  emotion_state: EmotionState
  goals: Goal[]
  runtime_state: RuntimeForm
}

function emptyForm(): Form {
  return {
    name: '',
    status: 'active',
    identity: {
      name: '',
      age: null,
      gender: '',
      occupation: '',
      origin: '',
      background: '',
      public_identity: '',
      hidden_identity: [],
    },
    personality: { traits: [], values: [], beliefs: [], fear: [], weakness: [] },
    behavior_rules: { allow_rules: [], forbidden_rules: [], conditional_rules: [] },
    emotion_state: { primary_emotion: '平静', intensity: 50, cause: '', duration: '' },
    goals: [],
    runtime_state: { health: 100, location: '' },
  }
}

/** 编辑态：把后端返回的 null 子表兜底成空对象，保证表单受控。 */
function fromCharacter(character: Character): Form {
  const base = emptyForm()
  return {
    name: character.name,
    status: character.status,
    identity: { ...base.identity, ...character.identity },
    personality: { ...base.personality, ...character.personality },
    behavior_rules: { ...base.behavior_rules, ...character.behavior_rules },
    emotion_state: { ...base.emotion_state, ...character.emotion_state },
    goals: character.goals.map((g) => ({ ...g })),
    runtime_state: character.runtime_state
      ? {
          health: character.runtime_state.health,
          location: character.runtime_state.location,
        }
      : base.runtime_state,
  }
}

interface Props {
  open: boolean
  worldId: string
  /** 传入则为编辑，省略则为新建 */
  character?: Character | null
  onClose: () => void
  onSaved: (character: Character) => void
}

/** 分区小标题，统一视觉。 */
function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-3 flex items-baseline gap-2">
      <h3 className="text-xs tracking-wider text-stone-500">{title}</h3>
      {hint && <span className="text-[11px] text-stone-400">{hint}</span>}
    </div>
  )
}

export function CharacterFormDialog({ open, worldId, character, onClose, onSaved }: Props) {
  const editing = character != null
  const [form, setForm] = useState<Form>(() =>
    character ? fromCharacter(character) : emptyForm(),
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 只对对象型分区做浅合并；goals 是数组，由 GoalEditor 整体替换
  const patch = <
    K extends 'identity' | 'personality' | 'behavior_rules' | 'emotion_state' | 'runtime_state',
  >(
    key: K,
    value: Partial<Form[K]>,
  ) => setForm((prev) => ({ ...prev, [key]: { ...prev[key], ...value } }))

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setError('请填写角色名称')
      return
    }
    setSubmitting(true)
    setError(null)

    const payload = {
      name: form.name.trim(),
      status: form.status,
      identity: { ...form.identity, name: form.identity.name || form.name.trim() },
      personality: form.personality,
      behavior_rules: form.behavior_rules,
      emotion_state: form.emotion_state,
      goals: form.goals.filter((g) => g.description.trim()),
      runtime_state: form.runtime_state,
    }

    try {
      const saved = character
        ? await charactersApi.update(character.id, payload)
        : await charactersApi.create(worldId, payload)
      onSaved(saved)
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title={character ? `编辑角色 · ${character.name}` : '新建角色'}
      subtitle="身份决定他是谁，人格决定他想做什么，行为规则决定他能做什么"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button loading={submitting} onClick={() => void handleSubmit()}>
            {editing ? '保存' : '创建'}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {/* ---- 基础 ---- */}
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <Field label="角色名称">
            <TextInput
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="如：林寒"
              autoFocus
            />
          </Field>
          <Field label="角色状态">
            <Select
              options={STATUS_OPTIONS}
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            />
          </Field>
        </div>

        {/* ---- 身份 ---- */}
        <section className="rounded border border-stone-200 bg-stone-50/60 p-4">
          <SectionTitle title="人物身份" hint="IDENTITY" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="年龄">
              <TextInput
                type="number"
                min={0}
                value={form.identity.age ?? ''}
                onChange={(e) =>
                  patch('identity', { age: e.target.value ? Number(e.target.value) : null })
                }
                placeholder="18"
              />
            </Field>
            <Field label="性别">
              <TextInput
                value={form.identity.gender}
                onChange={(e) => patch('identity', { gender: e.target.value })}
                placeholder="男"
              />
            </Field>
            <Field label="职业 / 社会身份">
              <TextInput
                value={form.identity.occupation}
                onChange={(e) => patch('identity', { occupation: e.target.value })}
                placeholder="江湖剑客"
              />
            </Field>
            <Field label="出身地">
              <TextInput
                value={form.identity.origin}
                onChange={(e) => patch('identity', { origin: e.target.value })}
                placeholder="青州"
              />
            </Field>
          </div>
          <div className="mt-4 space-y-4">
            <Field label="背景故事">
              <TextArea
                rows={2}
                value={form.identity.background}
                onChange={(e) => patch('identity', { background: e.target.value })}
                placeholder="幼年失去父母，由剑宗收养"
              />
            </Field>
            <Field label="公开身份">
              <TextInput
                value={form.identity.public_identity}
                onChange={(e) => patch('identity', { public_identity: e.target.value })}
                placeholder="普通剑客弟子"
              />
            </Field>
            <Field label="隐藏身份" hint="需剧情条件解锁后才会被其他 Agent 使用">
              <TagInput
                value={form.identity.hidden_identity}
                onChange={(next) => patch('identity', { hidden_identity: next })}
                placeholder="前朝皇族后裔"
              />
            </Field>
          </div>
        </section>

        {/* ---- 人格 ---- */}
        <section className="rounded border border-stone-200 bg-stone-50/60 p-4">
          <SectionTitle title="人格模型" hint="PERSONALITY" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="性格特征">
              <TagInput
                value={form.personality.traits}
                onChange={(next) => patch('personality', { traits: next })}
                placeholder="坚毅、沉默"
              />
            </Field>
            <Field label="核心价值观">
              <TagInput
                value={form.personality.values}
                onChange={(next) => patch('personality', { values: next })}
                placeholder="保护弱者"
              />
            </Field>
            <Field label="信念">
              <TagInput
                value={form.personality.beliefs}
                onChange={(next) => patch('personality', { beliefs: next })}
                placeholder="剑客必须守护承诺"
              />
            </Field>
            <Field label="恐惧">
              <TagInput
                value={form.personality.fear}
                onChange={(next) => patch('personality', { fear: next })}
                placeholder="失去伙伴"
              />
            </Field>
            <Field label="弱点">
              <TagInput
                value={form.personality.weakness}
                onChange={(next) => patch('personality', { weakness: next })}
                placeholder="容易被感情影响"
              />
            </Field>
          </div>
        </section>

        {/* ---- 行为规则 ---- */}
        <section className="rounded border border-stone-200 bg-stone-50/60 p-4">
          <SectionTitle title="行为规则" hint="BEHAVIOR RULES" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="允许行为">
              <TagInput
                value={form.behavior_rules.allow_rules}
                onChange={(next) => patch('behavior_rules', { allow_rules: next })}
                placeholder="保护伙伴、调查真相"
              />
            </Field>
            <Field label="禁止行为">
              <TagInput
                value={form.behavior_rules.forbidden_rules}
                onChange={(next) => patch('behavior_rules', { forbidden_rules: next })}
                placeholder="背叛朋友、伤害无辜"
              />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="条件规则">
              <ConditionalRulesEditor
                rules={form.behavior_rules.conditional_rules}
                onChange={(next) => patch('behavior_rules', { conditional_rules: next })}
              />
            </Field>
          </div>
        </section>

        {/* ---- 情绪 ---- */}
        <section className="rounded border border-stone-200 bg-stone-50/60 p-4">
          <SectionTitle title="情绪状态" hint="EMOTION" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="主要情绪">
              <TextInput
                value={form.emotion_state.primary_emotion}
                onChange={(e) => patch('emotion_state', { primary_emotion: e.target.value })}
                placeholder="愤怒"
              />
            </Field>
            <Field label={`强度 ${form.emotion_state.intensity}`}>
              <input
                type="range"
                min={0}
                max={100}
                value={form.emotion_state.intensity}
                onChange={(e) =>
                  patch('emotion_state', { intensity: Number(e.target.value) })
                }
                className="mt-2 w-full accent-stone-700"
              />
            </Field>
            <Field label="持续时间">
              <Select
                options={DURATION_OPTIONS}
                value={form.emotion_state.duration}
                onChange={(e) => patch('emotion_state', { duration: e.target.value })}
              />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="情绪成因">
              <TextInput
                value={form.emotion_state.cause}
                onChange={(e) => patch('emotion_state', { cause: e.target.value })}
                placeholder="发现父亲死亡线索"
              />
            </Field>
          </div>
        </section>

        {/* ---- 运行时状态 ---- */}
        <section className="rounded border border-stone-200 bg-stone-50/60 p-4">
          <SectionTitle title="运行时状态" hint="RUNTIME" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`生命值 ${form.runtime_state.health}`}>
              <input
                type="range"
                min={0}
                max={100}
                value={form.runtime_state.health}
                onChange={(e) =>
                  patch('runtime_state', { health: Number(e.target.value) })
                }
                className="mt-2 w-full accent-stone-700"
              />
            </Field>
            <Field label="当前地点">
              <TextInput
                value={form.runtime_state.location}
                onChange={(e) => patch('runtime_state', { location: e.target.value })}
                placeholder="长安"
              />
            </Field>
          </div>
          <p className="mt-2 text-[11px] text-stone-400">
            这些是高频变化字段，会随剧情推进被角色 Agent 更新
          </p>
        </section>

        {/* ---- 目标 ---- */}
        <section className="rounded border border-stone-200 bg-stone-50/60 p-4">
          <SectionTitle title="目标系统" hint="GOALS" />
          <GoalEditor goals={form.goals} onChange={(next) => setForm((p) => ({ ...p, goals: next }))} />
        </section>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </Modal>
  )
}
