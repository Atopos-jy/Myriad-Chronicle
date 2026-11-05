import { Modal } from '@/components/ui/Modal'
import { Link } from 'react-router-dom'
import { Field, Select } from '@/components/ui/Field'
import { chapterName, chapterNumber } from '@/story/presentation'
import type { Chapter } from '@/types/domain'

interface Props {
  panel: 'contents' | 'settings' | null
  onClose: () => void
  chapters: Chapter[]
  chapterId: string
  worldId: string
  fontSize: 'small' | 'normal' | 'large'
  lineHeight: 'compact' | 'normal' | 'relaxed'
  surface: 'mist' | 'grey'
  onFontSize: (value: 'small' | 'normal' | 'large') => void
  onLineHeight: (value: 'compact' | 'normal' | 'relaxed') => void
  onSurface: (value: 'mist' | 'grey') => void
}

export function ReaderPanels(props: Props) {
  return (
    <Modal open={props.panel !== null} onClose={props.onClose} title={props.panel === 'contents' ? '章节目录' : '阅读设置'}>
      {props.panel === 'contents' ? <ol className="m-0 list-none divide-y divide-stone-200 p-0">
        {props.chapters.map((chapter) => <li key={chapter.id} aria-current={chapter.id === props.chapterId ? 'page' : undefined} className="flex items-center justify-between gap-3 py-4 text-sm text-stone-600 aria-[current=page]:text-[#963e31]">
          <Link to={`/worlds/${props.worldId}/chronicles/${chapter.id}`} onClick={props.onClose} className="min-w-0 flex-1 leading-7 hover:text-[#963e31]">{chapterNumber(chapter)} · {chapterName(chapter)}</Link><span className="shrink-0 text-[11px] text-stone-400">正文未提供</span>
        </li>)}
        {!props.chapters.length && <li className="py-8 text-center text-sm text-stone-400">此界尚无篇目</li>}
      </ol> : <div className="space-y-6">
        <Field label="正文字号"><Select value={props.fontSize} options={[{ value: 'small', label: '18px' }, { value: 'normal', label: '19px' }, { value: 'large', label: '20px' }]} onChange={(event) => {
          const value = event.target.value
          if (value === 'small' || value === 'normal' || value === 'large') props.onFontSize(value)
        }} /></Field>
        <Field label="正文行距"><Select value={props.lineHeight} options={[{ value: 'compact', label: '1.9 倍' }, { value: 'normal', label: '2.0 倍' }, { value: 'relaxed', label: '2.1 倍' }]} onChange={(event) => {
          const value = event.target.value
          if (value === 'compact' || value === 'normal' || value === 'relaxed') props.onLineHeight(value)
        }} /></Field>
        <Field label="阅读底色"><Select value={props.surface} options={[{ value: 'mist', label: '雾白' }, { value: 'grey', label: '青灰' }]} onChange={(event) => {
          const value = event.target.value
          if (value === 'mist' || value === 'grey') props.onSurface(value)
        }} /></Field>
        <p className="m-0 text-xs leading-6 text-stone-400">设置仅在本次页面停留期间保留。</p>
      </div>}
    </Modal>
  )
}
