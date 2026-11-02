import { useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Field, Select, TextArea, TextInput } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { PLACE_KIND_CHOICES } from '@/constants/atlas'
import { placesApi } from '@/services/places'
import type { Place, PlaceKind } from '@/types/domain'

import { collectDescendantIds } from './place-utils'

interface Props {
  open: boolean
  worldId: string
  places: Place[]
  /** 传入则为编辑，省略则为新建 */
  place?: Place | null
  /** 新建时的默认上级（从某个地点下「添加下级」进入） */
  defaultParentId?: string | null
  onClose: () => void
  onSaved: () => void
}

/** 地点表单：名称、地理形态、上级与描述。形态只决定地图上的图标。 */
export function PlaceFormDialog({
  open,
  worldId,
  places,
  place,
  defaultParentId = null,
  onClose,
  onSaved,
}: Props) {
  const [name, setName] = useState(place?.name ?? '')
  const [description, setDescription] = useState(place?.description ?? '')
  const [kind, setKind] = useState<PlaceKind>(place?.kind ?? 'site')
  const [parentId, setParentId] = useState(place?.parent_id ?? defaultParentId ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 自己和自己的下级不能当上级，否则层级成环
  const blocked = place ? collectDescendantIds(places, place.id) : new Set<string>()
  const parentOptions = [
    { value: '', label: '不属于任何上级' },
    ...places
      .filter((item) => item.id !== place?.id && !blocked.has(item.id))
      .map((item) => ({ value: item.id, label: item.name })),
  ]

  const submit = async () => {
    if (!name.trim()) {
      setError('请填写地点名称')
      return
    }
    setSubmitting(true)
    setError(null)
    const payload = {
      name: name.trim(),
      description: description.trim(),
      kind,
      parent_id: parentId || null,
    }
    try {
      if (place) await placesApi.update(place.id, payload)
      else await placesApi.create(worldId, payload)
      onSaved()
      onClose()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '保存地点失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title={place ? `编辑地点 · ${place.name}` : '新增地点'}
      subtitle="上级地点表达地理层级，例如关中 → 长安 → 旧宅"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button loading={submitting} onClick={() => void submit()}>
            {place ? '保存' : '创建'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="地点名称">
          <TextInput
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="如：长安"
            autoFocus
          />
        </Field>
        <Field label="地理形态" hint="只决定地图上的标记样式，不影响层级与归属">
          <Select
            options={PLACE_KIND_CHOICES}
            value={kind}
            onChange={(e) => setKind(e.target.value as PlaceKind)}
          />
        </Field>
        <Field label="上级地点" hint="删除上级不会连带删除下级，下级会脱离层级保留">
          <Select
            options={parentOptions}
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
          />
        </Field>
        <Field label="地形与风物">
          <TextArea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="山川形胜、街巷格局与在此地能见到的景物"
          />
        </Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </Modal>
  )
}
