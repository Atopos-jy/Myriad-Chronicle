import { BookUser, MapPin, Pencil, Plus, RefreshCw, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field, Select, TextInput } from '@/components/ui/Field'
import { CREATOR_EYEBROW } from '@/constants/creator-theme'
import { CHARACTER_STATUS_LABEL, type Character } from '@/types/domain'

interface Props {
  characters: Character[]
  total: number
  loading: boolean
  query: string
  status: string
  deletingId: string | null
  error: string | null
  onQuery: (value: string) => void
  onStatus: (value: string) => void
  onCreate: () => void
  onView: (character: Character) => void
  onEdit: (character: Character) => void
  onDelete: (character: Character) => void
  onRefresh: () => void
}

// gap / min-h 用 ! 覆盖 index.css 里无层级的 .ui-button 重置
const ACTION_CLASS =
  'inline-flex items-center justify-center gap-[7px]! min-h-10! rounded p-2 text-xs ' +
  'text-[#d9b783] hover:bg-[#c9a16e19] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#d9b783]'

const PRIMARY_CLASS =
  'inline-flex items-center gap-2.5! min-h-[42px]! rounded border border-[#e8cda5] ' +
  'bg-[#dfbf8d] px-5 py-2.5 text-[#2e2518] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#d9b783]'

const LABEL_CLASS = 'mb-1 block text-xs tracking-wider text-[#9ba5a4]'

const TRAIT_CLASS =
  'rounded-[3px] border border-[#c9a66e29] px-[7px] py-[3px] text-[10px] text-[#c3b798] wrap-anywhere'

export function CharacterCollection(props: Props) {
  const { characters, total, loading, query, status, deletingId, error } = props

  return (
    <>
      <header className="flex items-center justify-between gap-5 max-[640px]:flex-wrap max-[640px]:items-start">
        <div>
          <p className={CREATOR_EYEBROW}>
            <BookUser size={15} /> CHARACTERS
          </p>
          <h1 className="my-3 text-[32px] font-medium tracking-[6px]">众生谱</h1>
          <p className="text-[13px] text-[#9ba5a4]">观众生之相，知其所求。</p>
        </div>
        <Button variant="plain" className={PRIMARY_CLASS} onClick={props.onCreate}>
          <Plus size={16} /> 创造角色
        </Button>
      </header>

      <div className="my-7 flex flex-wrap items-end gap-5 border-b border-[#c9a66e38] pb-[22px] max-[640px]:gap-3.5">
        <Field
          label="搜索角色"
          className="min-w-[190px] max-w-[400px] flex-1 max-[640px]:max-w-none max-[640px]:basis-full"
          labelClassName={LABEL_CLASS}
        >
          <div className="flex h-[42px] items-center gap-2.5 rounded border border-[#60727370] px-3 text-[#9ba5a4]">
            <Search size={16} aria-hidden="true" />
            <TextInput
              unstyled
              value={query}
              onChange={(event) => props.onQuery(event.target.value)}
              placeholder="姓名、身份或所在地"
              className="min-w-0 flex-1 border-0 bg-transparent text-[#e7dfcf]"
            />
          </div>
        </Field>
        <Field label="角色状态" labelClassName={LABEL_CLASS}>
          <Select
        tone="dark"
            unstyled
            className="min-h-[42px] min-w-[140px] rounded border border-[#60727370] bg-[#111c21] px-3 py-2 text-[#d6c9b6]"
            value={status}
            onChange={(event) => props.onStatus(event.target.value)}
            options={[
              { value: '', label: '全部状态' },
              ...Object.entries(CHARACTER_STATUS_LABEL).map(([value, label]) => ({ value, label })),
            ]}
          />
        </Field>
        <span className="ml-auto pb-3 text-xs text-[#9ba5a4] max-[640px]:ml-0" aria-live="polite">
          共 {total} 位 · 当前 {characters.length} 位
        </span>
        <Button
          variant="plain"
          className={ACTION_CLASS}
          onClick={props.onRefresh}
          disabled={loading}
        >
          <RefreshCw size={14} /> 刷新
        </Button>
      </div>

      {error && (
        <p className="border border-[#b96c5666] p-3.5 text-[#e8b3a2]" role="alert">
          {error}
        </p>
      )}
      {loading && (
        <p className="text-[13px] text-[#9ba5a4]" role="status">
          正在读取众生档案…
        </p>
      )}
      {!loading && characters.length === 0 && (
        <div className="flex flex-col items-center rounded-[5px] border border-dashed border-[#c9a66e38] px-5 py-[68px] text-center text-[#b5a78f]">
          <BookUser size={30} />
          <h2 className="text-[22px] font-normal tracking-[3px]">
            {total ? '未找到匹配的角色' : '此界众生，尚待落笔'}
          </h2>
          <p className="mb-6 text-[13px] text-[#9ba5a4]">
            {total ? '调整搜索词或状态筛选，再次查找。' : '创造第一位角色，为世界写下身份、性格与目标。'}
          </p>
          {!total && (
            <Button variant="plain" className={PRIMARY_CLASS} onClick={props.onCreate}>
              创造角色
            </Button>
          )}
        </div>
      )}

      <div
        className="grid grid-cols-3 gap-5 max-[1100px]:grid-cols-2 max-[640px]:grid-cols-1"
        aria-busy={loading}
      >
        {characters.map((character) => (
          <article
            key={character.id}
            className="min-w-0 rounded-[5px] border border-[#c9a66e38] bg-[#111c21] px-[22px] pt-6 pb-2.5"
          >
            <div className="flex items-center gap-3">
              <span
                className="grid h-[54px] w-12 shrink-0 place-items-center rounded border border-[#b5966150] bg-[#c9a16e0a] text-2xl text-[#d9b783]"
                aria-hidden="true"
              >
                {character.name.slice(0, 1)}
              </span>
              <div className="min-w-0">
                <h2 className="m-0 text-[21px] font-medium tracking-[2px] wrap-anywhere">
                  {character.name}
                </h2>
                <p className="mt-1.5 mb-0 text-[11px] text-[#9ba5a4]">
                  {character.identity?.occupation || '身份未记载'}
                </p>
              </div>
              <span className="ml-auto shrink-0 text-[11px] text-[#b8c3af]">
                {CHARACTER_STATUS_LABEL[character.status] ?? character.status}
              </span>
            </div>

            <p className="mt-[22px] mb-4 line-clamp-3 min-h-[66px] text-xs leading-[1.9] text-[#aab1ad] wrap-anywhere">
              {character.identity?.background || '尚未记载人物背景。'}
            </p>

            <div className="flex min-h-[25px] flex-wrap gap-1.5">
              {character.personality?.traits.length ? (
                character.personality.traits
                  .slice(0, 4)
                  .map((trait, index) => (
                    <span key={`${trait}-${index}`} className={TRAIT_CLASS}>
                      {trait}
                    </span>
                  ))
              ) : (
                <span className={TRAIT_CLASS}>性格待记载</span>
              )}
            </div>

            <p className="my-[18px] flex items-center gap-1.5 text-[11px] text-[#9ba5a4]">
              <MapPin size={13} />
              {character.runtime_state?.location || '所在地未记载'}
            </p>

            <footer className="flex flex-wrap gap-1 border-t border-[#c9a66e29] pt-1.5">
              <Button
                variant="plain"
                className={`${ACTION_CLASS} mr-auto`}
                onClick={() => props.onView(character)}
              >
                查看档案
              </Button>
              <Button
                variant="plain"
                className={ACTION_CLASS}
                aria-label={`编辑${character.name}`}
                onClick={() => props.onEdit(character)}
              >
                <Pencil size={14} />
                编辑
              </Button>
              <Button
                variant="plain"
                className={`${ACTION_CLASS} text-[#d0a18e]`}
                aria-label={`删除${character.name}`}
                disabled={deletingId !== null}
                loading={deletingId === character.id}
                onClick={() => props.onDelete(character)}
              >
                <Trash2 size={14} />
                删除
              </Button>
            </footer>
          </article>
        ))}
      </div>
    </>
  )
}
