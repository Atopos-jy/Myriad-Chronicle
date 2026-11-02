/** 完整人物档案的六块正文：身份、人格、情绪、目标、行为规则、当前处境。 */

import type { Character } from '@/types/domain'

const SECTION = 'border-t border-[#c9a66e2e] pt-5 first:border-0 first:pt-0'

const SECTION_TITLE =
  'mb-3.5 flex items-center gap-2.5 text-[13px] font-normal tracking-[3px] text-[#d9b783] ' +
  '[&::before]:h-px [&::before]:w-4 [&::before]:bg-current [&::before]:content-[""]'

const FACTS =
  'grid grid-cols-[104px_minmax(0,1fr)] gap-x-5 gap-y-2.5 ' +
  'max-[640px]:grid-cols-[76px_minmax(0,1fr)] max-[640px]:gap-2'

const TERM = 'text-[12px] text-[#8e9a95]'

const VALUE = 'm-0 text-[13px] leading-[1.9] text-[#d6cdbc] wrap-anywhere'

/** 空值统一显示为「未记载」，避免出现空白格 */
function text(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '') return '未记载'
  return String(value)
}

function list(values: string[] | undefined) {
  return values?.length ? values.join('、') : '未记载'
}

/** 条件规则是自由结构，摊平成「键: 值」比直接打印 JSON 更好读 */
function flatten(rule: Record<string, unknown>) {
  return Object.entries(rule)
    .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join('、') : String(value)}`)
    .join(' · ')
}

export function ArchiveProfile({ character }: { character: Character }) {
  const { identity, personality, emotion_state: emotion, behavior_rules: rules, runtime_state: runtime } =
    character

  return (
    <div className="space-y-6">
      <section className={SECTION}>
        <h3 className={SECTION_TITLE}>身份</h3>
        <dl className={FACTS}>
          <dt className={TERM}>职业</dt>
          <dd className={VALUE}>{text(identity?.occupation)}</dd>
          <dt className={TERM}>年龄 / 性别</dt>
          <dd className={VALUE}>
            {text(identity?.age)} / {text(identity?.gender)}
          </dd>
          <dt className={TERM}>出身</dt>
          <dd className={VALUE}>{text(identity?.origin)}</dd>
          <dt className={TERM}>公开身份</dt>
          <dd className={VALUE}>{text(identity?.public_identity)}</dd>
          <dt className={TERM}>隐藏身份</dt>
          <dd className={VALUE}>{list(identity?.hidden_identity)}</dd>
          <dt className={TERM}>背景</dt>
          <dd className={`${VALUE} whitespace-pre-wrap`}>{text(identity?.background)}</dd>
        </dl>
      </section>

      <section className={SECTION}>
        <h3 className={SECTION_TITLE}>人格</h3>
        <dl className={FACTS}>
          <dt className={TERM}>性格</dt>
          <dd className={VALUE}>{list(personality?.traits)}</dd>
          <dt className={TERM}>价值观</dt>
          <dd className={VALUE}>{list(personality?.values)}</dd>
          <dt className={TERM}>信念</dt>
          <dd className={VALUE}>{list(personality?.beliefs)}</dd>
          <dt className={TERM}>恐惧</dt>
          <dd className={VALUE}>{list(personality?.fear)}</dd>
          <dt className={TERM}>弱点</dt>
          <dd className={VALUE}>{list(personality?.weakness)}</dd>
        </dl>
      </section>

      <section className={SECTION}>
        <h3 className={SECTION_TITLE}>情绪</h3>
        {emotion ? (
          <dl className={FACTS}>
            <dt className={TERM}>当前情绪</dt>
            <dd className={VALUE}>
              {text(emotion.primary_emotion)} · 强度 {emotion.intensity}
            </dd>
            <dt className={TERM}>起因</dt>
            <dd className={VALUE}>{text(emotion.cause)}</dd>
            <dt className={TERM}>持续</dt>
            <dd className={VALUE}>{text(emotion.duration)}</dd>
          </dl>
        ) : (
          <p className={VALUE}>情绪尚未记载。</p>
        )}
      </section>

      <section className={SECTION}>
        <h3 className={SECTION_TITLE}>目标</h3>
        {character.goals.length ? (
          <ul className="m-0 list-none space-y-2.5 p-0">
            {character.goals.map((goal, index) => (
              <li
                key={`${goal.type}-${index}`}
                className="rounded-[3px] border border-[#c9a66e29] bg-[#ffffff04] p-3.5"
              >
                <p className="m-0 text-[13px] leading-[1.8] text-[#e0cfb0]">
                  <span className="mr-2 text-[11px] text-[#a79d88]">
                    {goal.type === 'long' ? '长期' : '短期'}
                  </span>
                  {goal.description}
                </p>
                <p className="mt-1.5 mb-0 text-[11px] text-[#8e9a95]">
                  {goal.status || '状态未记载'} · 进度 {goal.progress}% · 优先级 {goal.priority}
                  {goal.deadline ? ` · 期限 ${goal.deadline}` : ''}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className={VALUE}>尚未记载目标。</p>
        )}
      </section>

      <section className={SECTION}>
        <h3 className={SECTION_TITLE}>行为规则</h3>
        {rules ? (
          <dl className={FACTS}>
            <dt className={TERM}>允许</dt>
            <dd className={VALUE}>{list(rules.allow_rules)}</dd>
            <dt className={TERM}>禁止</dt>
            <dd className={VALUE}>{list(rules.forbidden_rules)}</dd>
            <dt className={TERM}>条件</dt>
            <dd className={VALUE}>
              {rules.conditional_rules.length
                ? rules.conditional_rules.map((rule, index) => (
                    <span key={index} className="block">
                      {flatten(rule)}
                    </span>
                  ))
                : '未记载'}
            </dd>
          </dl>
        ) : (
          <p className={VALUE}>行为规则尚未记载。</p>
        )}
      </section>

      <section className={SECTION}>
        <h3 className={SECTION_TITLE}>当前处境</h3>
        <dl className={FACTS}>
          <dt className={TERM}>健康</dt>
          <dd className={VALUE}>{runtime ? runtime.health : '未记载'}</dd>
          <dt className={TERM}>所在地</dt>
          <dd className={VALUE}>{text(runtime?.location)}</dd>
          <dt className={TERM}>所在章节</dt>
          <dd className={VALUE}>{text(runtime?.current_chapter)}</dd>
        </dl>
      </section>
    </div>
  )
}
