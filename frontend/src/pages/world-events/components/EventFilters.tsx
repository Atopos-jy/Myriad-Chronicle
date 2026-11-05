import { Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Select, TextInput } from '@/components/ui/Field'
import { EVENT_TYPE_LABEL } from '@/types/domain'

interface Props {
  query: string
  name: string
  type: string
  names: string[]
  types: string[]
  onQuery: (value: string) => void
  onName: (value: string) => void
  onType: (value: string) => void
}

export function EventFilters({ query, name, type, names, types, onQuery, onName, onType }: Props) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <div role="group" aria-label="事件类型" className="flex flex-wrap gap-1.5">
        {[{ value: '', label: '全部事件' }, ...types.map((value) => ({ value, label: EVENT_TYPE_LABEL[value] ?? value }))].map((option) => (
          <Button key={option.value} variant="plain" aria-pressed={type === option.value} onClick={() => onType(option.value)}
            className={`rounded border px-3 py-2 text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfbc81] ${type === option.value ? 'border-[#c9a66e99] bg-[#c9a66e20] text-[#eed8aa]' : 'border-transparent text-[#a7ac9b] hover:border-[#c9a66e30] hover:text-[#eed8aa]'}`}>
            {option.label}
          </Button>
        ))}
      </div>
      <div className="flex h-10 min-w-[200px] flex-1 items-center gap-2 rounded border border-[#c9a66e30] bg-[#08191e] px-3 text-[#a89a7f]">
        <Search size={15} aria-hidden />
        <TextInput unstyled aria-label="搜索事件" value={query} onChange={(event) => onQuery(event.target.value)} placeholder="搜索事件、人物或行动…" className="min-w-0 flex-1 border-0 bg-transparent text-xs text-[#ded5c0]" />
      </div>
      <Select tone="dark" unstyled aria-label="按参与人物筛选" value={name} onChange={(event) => onName(event.target.value)}
        options={[{ value: '', label: '全部人物' }, ...names.map((value) => ({ value, label: value }))]}
        className="h-10! max-w-full min-w-[130px] rounded border border-[#c9a66e30] bg-[#08191e] px-3 text-xs text-[#c6baa1]" />
    </div>
  )
}
