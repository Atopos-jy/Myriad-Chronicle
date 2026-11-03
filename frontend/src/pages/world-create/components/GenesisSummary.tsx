/**
 * 创世最后一步的复核。
 *
 * 只读呈现已经填过的内容，不提供编辑入口 —— 要改就回对应步骤。
 * 空值统一显示「未填」，不用「无」这种容易被当成刻意的说法。
 */

import { genreLabel } from '@/constants/world'
import type { WorldEditorForm } from '@/components/world/world-editor-model'

interface Props {
  form: WorldEditorForm
}

const GRID = 'grid grid-cols-[92px_minmax(0,1fr)] gap-x-4 gap-y-3 text-[13px] max-[600px]:grid-cols-1 max-[600px]:gap-y-1'
const LABEL = 'text-[11px] tracking-[2px] text-[#7f8b86] max-[600px]:mt-2'
const VALUE = 'text-[#ddd3c2] wrap-anywhere'

export function GenesisSummary({ form }: Props) {
  const power = [form.powerType.trim(), form.powerLevel.trim() && `${form.powerLevel} 重`]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="rounded-[3px] border border-[#c9a66e2e] bg-[#ffffff02] px-5 py-5">
      <h2 className="m-0 mb-4 flex items-center gap-3 text-base font-normal tracking-[3px] text-[#e3c79b]">
        <span className="grid size-[26px] place-items-center border border-[#c9a66e60] text-xs">肆</span>
        天地已成
      </h2>

      <dl className={`m-0 ${GRID}`}>
        <dt className={LABEL}>世界名称</dt>
        <dd className={`m-0 ${VALUE} font-serif text-[17px] tracking-[2px] text-[#f0e6d3]`}>
          {form.name.trim() || '未填'}
        </dd>

        <dt className={LABEL}>世界题材</dt>
        <dd className={`m-0 ${VALUE}`}>{genreLabel(form.genre)}</dd>

        <dt className={LABEL}>世界简介</dt>
        <dd className={`m-0 ${VALUE} whitespace-pre-line`}>{form.description.trim() || '未填'}</dd>

        <dt className={LABEL}>时代 · 文化</dt>
        <dd className={`m-0 ${VALUE}`}>
          {[form.era.trim(), form.culture.trim()].filter(Boolean).join(' · ') || '未填'}
        </dd>

        <dt className={LABEL}>文明水平</dt>
        <dd className={`m-0 ${VALUE}`}>{form.technologyLevel.trim() || '未填'}</dd>

        <dt className={LABEL}>力量体系</dt>
        <dd className={`m-0 ${VALUE}`}>{power || '未填'}</dd>

        <dt className={LABEL}>地理环境</dt>
        <dd className={`m-0 ${VALUE}`}>
          {form.geography.length > 0 ? form.geography.join('、') : '未填'}
        </dd>

        <dt className={LABEL}>天地法则</dt>
        <dd className={`m-0 ${VALUE}`}>
          <RuleLine label="死亡" value={form.deathRule} />
          <RuleLine label="力量" value={form.magicRule} />
          <RuleLine label="社会" value={form.socialRule} />
          {Object.entries(form.extraRules).map(([key, value]) => (
            <RuleLine key={key} label={key} value={value} />
          ))}
          {!hasAnyRule(form) && '未填'}
        </dd>
      </dl>

      <p className="m-0 mt-5 border-t border-[#c9a66e24] pt-4 text-[11px] leading-[1.9] text-[#8e9a95]">
        落笔后世界即建立。初始角色与关系暂不在此步创建，可进入世界后于众生谱补充。
      </p>
    </div>
  )
}

function RuleLine({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null
  return (
    <span className="block">
      <span className="text-[#8e9a95]">{label}：</span>
      {value.trim()}
    </span>
  )
}

function hasAnyRule(form: WorldEditorForm): boolean {
  return (
    Boolean(form.deathRule.trim() || form.magicRule.trim() || form.socialRule.trim()) ||
    Object.values(form.extraRules).some((value) => value.trim())
  )
}
