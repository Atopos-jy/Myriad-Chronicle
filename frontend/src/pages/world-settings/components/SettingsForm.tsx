import { BookOpen, Box, Check, Layers, Lightbulb, Orbit, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Field, Select, TextArea } from '@/components/ui/Field'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { WorldEditorFields } from '@/components/world/WorldEditorFields'
import { useWorldEditorForm } from '@/components/world/use-world-editor-form'
import { EDITOR_FORM } from '@/constants/creator-theme'
import { genreLabel } from '@/constants/world'
import type { World, WorldCreateInput } from '@/types/domain'

interface Props {
  world: World
  onSubmit: (input: WorldCreateInput) => Promise<World>
  onSaved: (world: World) => void
}

const PANEL = 'min-w-0 rounded-xl border border-[#c9a66e50] bg-linear-to-br from-[#20282e] to-[#131d25] px-6 pb-6 max-[600px]:px-4'
const TAB = 'inline-flex shrink-0 items-center gap-2 rounded-full border-transparent! px-3 py-1.5 text-xs! text-[#d5b98d]! data-[state=active]:bg-[#5b3829] data-[state=active]:text-[#f2d6ad]! data-disabled:opacity-50'
const BADGE = 'mr-3 inline-grid size-8 place-items-center rounded border border-[#bc774c] bg-[#66372a] text-sm text-[#f0cc9b]'

export function SettingsForm({ world, onSubmit, onSaved }: Props) {
  const { form, change, commit, submitting, error, saved } = useWorldEditorForm({ initialWorld: world, onSubmit, onSaved })
  const overview = [
    ['世界名称', form.name], ['世界题材', genreLabel(form.genre)], ['时代背景', form.era],
    ['文化体系', form.culture], ['科技水平', form.technologyLevel], ['力量体系', form.powerType],
    ['世界简介', form.description],
  ]
  const completion = Math.round(overview.filter(([, value]) => value.trim()).length / overview.length * 100)

  return (
    <form className={EDITOR_FORM + ' border-0! bg-transparent! p-0!'} noValidate onSubmit={(event) => {
      event.preventDefault()
      void commit()
    }}>
      <Tabs defaultValue="basic">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <TabsList aria-label="世界设定分类" className="max-w-full overflow-x-auto rounded-full border border-[#c9a66e40]! bg-[#101a22] p-0.5">
            <TabsTrigger value="basic" className={TAB}><Layers size={14} aria-hidden />基础设定</TabsTrigger>
            <TabsTrigger value="rules" className={TAB}><Box size={14} aria-hidden />世界规则</TabsTrigger>
            <TabsTrigger value="evolution" className={TAB}><Orbit size={14} aria-hidden />演化机制</TabsTrigger>
            <TabsTrigger value="public" className={TAB}><Users size={14} aria-hidden />公开设置</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-4">
            {saved && <span role="status" className="flex items-center gap-2 text-sm text-[#ddbf92]"><Check size={16} aria-hidden />已保存</span>}
            <Button type="submit" variant="plain" loading={submitting} className="rounded-md border border-[#d19b64] bg-linear-to-b from-[#884536] to-[#54291f] px-4 py-1.5 text-xs text-[#f1d4ae] hover:border-[#edbe87]">保存修改</Button>
          </div>
        </div>
        {error && <p role="alert" className="mb-5 text-sm text-[#f2a39a]">{error}</p>}
        <div className="grid grid-cols-[minmax(0,1fr)_290px] items-start gap-6 max-[1050px]:grid-cols-1">
          <fieldset disabled={submitting}>
            <TabsContent value="basic" className="space-y-7">
              <div className={PANEL}>
                <h2 className="-mt-3 mb-5 text-xl text-[#ebc994]"><span className={BADGE}>壹</span>世界本源</h2>
                <WorldEditorFields form={form} onChange={change} section="origin" />
              </div>
              <div className={PANEL}>
                <h2 className="-mt-3 mb-5 text-xl text-[#ebc994]"><span className={BADGE}>贰</span>山河与文明</h2>
                <WorldEditorFields form={form} onChange={change} section="land" />
              </div>
              <div className={PANEL}>
                <h2 className="-mt-3 mb-5 text-xl text-[#ebc994]"><span className={BADGE}>叁</span>叙事与氛围</h2>
                <Field label="叙事基调" hint="用于今后编纂正文，最多 500 字">
                  <TextArea rows={3} maxLength={500} value={form.narrativeTone} onChange={(event) => change('narrativeTone', event.target.value)} />
                </Field>
              </div>
            </TabsContent>
            <TabsContent value="rules">
              <div className={PANEL}>
                <h2 className="-mt-3 mb-5 text-xl text-[#ebc994]"><span className={BADGE}>壹</span>天地法则</h2>
                <WorldEditorFields form={form} onChange={change} section="law" />
              </div>
            </TabsContent>
            <TabsContent value="evolution">
              <div className={PANEL + ' pt-5'}>
                <h2 className="text-xl text-[#ebc994]">手动推演</h2>
                <p className="mt-3 text-sm leading-7">在观天台发起事件，经过世界规则校验后由人物响应并结算。</p>
                <Link to={`/worlds/${world.id}`} className="mt-4 inline-block text-sm text-[#ebc994] underline">前往观天台</Link>
              </div>
            </TabsContent>
            <TabsContent value="public">
              <div className={PANEL + ' pt-5'}>
                <Field label="诸天万界展示" hint="保存后公开世界名称、题材、简介和时间。角色、事件与正文仍由归属者访问。">
                  <Select tone="dark" disabled={submitting} value={form.discoverable ? 'public' : 'private'}
                    options={[{ value: 'private', label: '仅自己可见' }, { value: 'public', label: '公开世界简介' }]}
                    onChange={(event) => change('discoverable', event.target.value === 'public')} />
                </Field>
              </div>
            </TabsContent>
          </fieldset>
          <aside className={PANEL + ' pt-5'}>
            <h2 className="flex items-center gap-2 border-b border-[#c9a66e30] pb-3 text-lg text-[#e6c693]"><BookOpen size={18} aria-hidden />世界概览</h2>
            <dl className="my-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
              {overview.map(([label, value]) => <div key={label} className="contents"><dt className="text-[#b6a080]">{label}</dt><dd className="m-0 whitespace-pre-wrap text-[#ded2bd] wrap-anywhere">{value.trim() || '未填写'}</dd></div>)}
            </dl>
            <div className="flex items-center gap-4 border-y border-[#c9a66e30] py-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-full p-1" style={{ background: `conic-gradient(#e2b880 ${completion}%, #363b3d 0)` }}><span className="grid size-full place-items-center rounded-full bg-[#1c252d] text-sm text-[#e6c693]">{completion}%</span></span>
              <div><p className="text-sm text-[#e6c693]">设定完成度</p><p className="text-xs text-[#b6a994]">按概览中已填写的字段计算</p></div>
            </div>
            <h3 className="mt-5 flex items-center gap-2 text-[#e6c693]"><Lightbulb size={17} aria-hidden />设置提示</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-6 text-[#c4b9a5] marker:text-[#c79b67]">
              <li>简介可概括此界的核心冲突与独特气质。</li>
              <li>文化体系可与时代背景相呼应。</li>
              <li>力量体系可注明境界与能力来源。</li>
            </ul>
          </aside>
        </div>
      </Tabs>
    </form>
  )
}
