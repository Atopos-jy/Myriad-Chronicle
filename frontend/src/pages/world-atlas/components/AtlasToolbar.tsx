import { Map, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Select, TextInput } from '@/components/ui/Field'
import { CREATOR_GOLD_BUTTON, CREATOR_SEARCH_INPUT } from '@/constants/creator-theme'
import { PLACE_KIND_OPTIONS } from '../atlas'

interface Props {
  query: string
  kindFilter: string
  total: number
  hitCount: number
  unplacedCount: number
  loading: boolean
  onQuery: (value: string) => void
  onKindFilter: (value: string) => void
  onCreate: () => void
}

export function AtlasToolbar(props: Props) {
  return (
    <>
      <header className="mb-7 flex flex-wrap items-center justify-between gap-5">
        <div>
          <p className="mb-2 flex items-center gap-2 text-[10px] tracking-[3px] text-[#aa9674]"><Map size={13} aria-hidden />此间山河 · 地理图志</p>
          <h1 className="m-0 text-[32px] font-medium tracking-[6px] text-[#ead6ad]">山河志</h1>
          <p className="mt-3 mb-0 text-xs tracking-[1px] text-[#9ba99e]">山川有迹，众生有归处。</p>
        </div>
        <Button variant="plain" className={CREATOR_GOLD_BUTTON} onClick={props.onCreate}><Plus size={14} aria-hidden />新增地点</Button>
      </header>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex h-10 min-w-[200px] max-w-[440px] flex-1 items-center gap-2.5 rounded border border-[#c9a66e30] bg-[#091a20] px-3 text-[#8d9e94]">
          <Search size={15} aria-hidden />
          <TextInput unstyled aria-label="搜索地点" value={props.query} placeholder="寻访山河 · 地点、地志、在此的角色" className={CREATOR_SEARCH_INPUT} onChange={(event) => props.onQuery(event.target.value)} />
        </div>
        <Select tone="dark" unstyled options={PLACE_KIND_OPTIONS} value={props.kindFilter} aria-label="按地理形态筛选"
          className="min-h-10! min-w-[140px] rounded border border-[#c9a66e30] bg-[#091a20] px-3 text-xs text-[#cfbea0]"
          onChange={(event) => props.onKindFilter(event.target.value)} />
        <p role="status" className="m-0 ml-auto text-[11px] text-[#8f9d94] max-[640px]:w-full">
          {props.loading ? '正在读取山河地志…' : props.query.trim() || props.kindFilter ? `寻得 ${props.hitCount} 处 · 共 ${props.total} 处` : `已记 ${props.total} 处 · ${props.unplacedCount} 处待落点`}
        </p>
      </div>
    </>
  )
}
