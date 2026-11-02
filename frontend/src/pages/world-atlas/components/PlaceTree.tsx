import { MapPin, Mountain, Pencil, Plus, Trash2, Users } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import {
  CREATOR_DELETE_LINK,
  CREATOR_ICON_BUTTON,
  CREATOR_OUTLINE_BUTTON,
} from '@/constants/creator-theme'
import type { Place } from '@/types/domain'

import type { PlaceNode } from './place-tree'

interface Props {
  nodes: PlaceNode[]
  deletingId: string | null
  onEdit: (place: Place) => void
  onAddChild: (parent: Place) => void
  onDelete: (place: Place) => void
}

type FlatProps = Omit<Props, 'onAddChild'>

const NODE_BODY =
  'min-w-0 flex-1 border-l border-[#c9a66e33] pl-4 [&_h3]:m-0 [&_h3]:text-[16px] ' +
  '[&_h3]:font-normal [&_h3]:tracking-[2px] [&_h3]:text-[#e0cfb0]'

const RESIDENT_CHIP =
  'rounded-[2px] border border-[#c9a66e2e] px-2 py-0.5 text-[10px] text-[#b7bfb4]'

const ACTION_ROW = 'flex shrink-0 items-center gap-1'

function NodeActions({ place, deletingId, onEdit, onDelete, withChild }: {
  place: Place
  deletingId: string | null
  onEdit: (place: Place) => void
  onDelete: (place: Place) => void
  withChild?: (parent: Place) => void
}) {
  return (
    <div className={ACTION_ROW}>
      {withChild && (
        <Button
          variant="plain"
          className={CREATOR_ICON_BUTTON}
          aria-label={`在${place.name}下新增地点`}
          onClick={() => withChild(place)}
        >
          <Plus size={15} aria-hidden />
        </Button>
      )}
      <Button
        variant="plain"
        className={CREATOR_ICON_BUTTON}
        aria-label={`编辑地点${place.name}`}
        onClick={() => onEdit(place)}
      >
        <Pencil size={14} aria-hidden />
      </Button>
      <Button
        variant="plain"
        className={CREATOR_DELETE_LINK}
        aria-label={`删除地点${place.name}`}
        disabled={deletingId === place.id}
        onClick={() => onDelete(place)}
      >
        <Trash2 size={14} aria-hidden />
      </Button>
    </div>
  )
}

/** 地点树：层级用嵌套列表表达，缩进即上下级，不靠额外字段判断。 */
export function PlaceTree({ nodes, deletingId, onEdit, onAddChild, onDelete }: Props) {
  return (
    <ul className="m-0 list-none space-y-3 p-0">
      {nodes.map((node) => (
        <li key={node.place.id}>
          <div className="flex items-start gap-1">
            <span className="mt-1.5 shrink-0 text-[#c9a66e]">
              <MapPin size={15} aria-hidden />
            </span>
            <div className={NODE_BODY}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3>{node.place.name}</h3>
                {node.residents.length > 0 && (
                  <span className="flex flex-wrap items-center gap-1.5">
                    <Users size={12} className="text-[#8e9a95]" aria-hidden />
                    {node.residents.map((character) => (
                      <span key={character.id} className={RESIDENT_CHIP}>
                        {character.name}
                      </span>
                    ))}
                  </span>
                )}
              </div>
              {node.place.description && (
                <p className="mt-1.5 mb-0 text-[12px] leading-[1.9] text-[#a9b2ac]">
                  {node.place.description}
                </p>
              )}
              {node.children.length > 0 && (
                <div className="mt-3">
                  <PlaceTree
                    nodes={node.children}
                    deletingId={deletingId}
                    onEdit={onEdit}
                    onAddChild={onAddChild}
                    onDelete={onDelete}
                  />
                </div>
              )}
            </div>
            <NodeActions
              place={node.place}
              deletingId={deletingId}
              onEdit={onEdit}
              onDelete={onDelete}
              withChild={onAddChild}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** 搜索时平铺命中项，避免父节点被筛掉后子节点看不见。 */
export function PlaceFlatList({ nodes, deletingId, onEdit, onDelete }: FlatProps) {
  const flat: PlaceNode[] = []
  const walk = (list: PlaceNode[]) => {
    for (const node of list) {
      flat.push({ ...node, children: [] })
      walk(node.children)
    }
  }
  walk(nodes)

  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 max-[900px]:grid-cols-1">
      {flat.map((node) => (
        <li
          key={node.place.id}
          className="flex items-start justify-between gap-3 rounded-[3px] border border-[#c9a66e2e] bg-[#ffffff03] px-4 py-3"
        >
          <div className="min-w-0">
            <h3 className="m-0 text-[15px] font-normal tracking-[1px] text-[#e0cfb0]">
              {node.place.name}
            </h3>
            <p className="mt-1 mb-0 text-[11px] leading-[1.8] text-[#a2aca6]">
              {node.place.description || '尚未记录地形与风物'}
            </p>
            <p className="mt-1 mb-0 text-[10px] text-[#8e9a95]">
              {node.residents.length
                ? `在此：${node.residents.map((character) => character.name).join('、')}`
                : '暂无角色停留'}
            </p>
          </div>
          <NodeActions
            place={node.place}
            deletingId={deletingId}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </li>
      ))}
    </ul>
  )
}

/** 空态：与其它工作空间页面保持同一视觉。 */
export function PlaceEmpty({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-14 text-center text-[#bcc2ba]">
      <Mountain size={30} aria-hidden />
      <p className="m-0 text-[13px]">山河未志，尚无已记载的地点</p>
      <Button variant="plain" className={CREATOR_OUTLINE_BUTTON} onClick={onCreate}>
        <Plus size={14} aria-hidden /> 记下第一个地点
      </Button>
    </div>
  )
}
