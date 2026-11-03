import { Layers, Search, SlidersHorizontal } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { Select, TextInput } from '@/components/ui/Field'
import { CREATOR_SEARCH, CREATOR_SEARCH_INPUT, CREATOR_SELECT } from '@/constants/creator-theme'
import { EXPLORE_SORT_OPTIONS } from '@/constants/navigation'
import { GENRE_OPTIONS } from '@/constants/world'

interface Props {
  keyword: string
  genre: string
  sort: string
  filtering: boolean
  onChange: (key: 'genre' | 'sort' | 'q', value: string) => void
  onClear: () => void
}

export function ExploreFilters({ keyword, genre, sort, filtering, onChange, onClear }: Props) {
  return (
    <div className="flex min-h-[78px] flex-wrap items-center gap-x-7 gap-y-3 border-b border-[#c9a66e24] py-4 max-sm:gap-x-5">
      <div className={`${CREATOR_SEARCH} w-[315px]! rounded-[4px] border-[#c9a66e1f] bg-[#ffffff05] max-sm:w-full!`}>
        <Search size={17} strokeWidth={1.5} aria-hidden />
        <TextInput unstyled aria-label="搜索世界" placeholder="搜索世界名称或简介…"
          className={CREATOR_SEARCH_INPUT} value={keyword}
          onChange={(event) => onChange('q', event.target.value)} />
      </div>
      <div className="flex items-center gap-3 text-[#d5c3a3]">
        <Layers size={17} strokeWidth={1.4} aria-hidden />
        <Select tone="dark" unstyled aria-label="世界题材" className={CREATOR_SELECT}
          value={genre} options={[{ value: '', label: '全部题材' }, ...GENRE_OPTIONS]}
          onChange={(event) => onChange('genre', event.target.value)} />
      </div>
      <div className="flex items-center gap-3 text-[#d5c3a3]">
        <SlidersHorizontal size={17} strokeWidth={1.4} aria-hidden />
        <Select tone="dark" unstyled aria-label="世界排序" className={CREATOR_SELECT}
          value={sort} options={EXPLORE_SORT_OPTIONS}
          onChange={(event) => onChange('sort', event.target.value)} />
      </div>
      <div className="ml-auto flex items-center gap-4 max-md:ml-0">
        {filtering && <Button variant="plain" onClick={onClear}
          className="min-h-9! px-1! text-xs text-[#d8b681] hover:text-[#f0e4d0]">清除筛选</Button>}
        <span className="text-[11px] tracking-[1px] text-[#969e93] max-lg:hidden">按可访问信息浏览</span>
      </div>
    </div>
  )
}
