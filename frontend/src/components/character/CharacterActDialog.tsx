import { useState } from 'react'

import { Button } from '../ui/Button'
import { Field, TextArea } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { agentApi } from '../../services/agent'
import type { CharacterAction } from '../../types/domain'

interface Props {
  open: boolean
  characterId: string
  characterName: string
  onClose: () => void
}

export function CharacterActDialog({ open, characterId, characterName, onClose }: Props) {
  const [event, setEvent] = useState('')
  const [result, setResult] = useState<CharacterAction | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRun = async () => {
    if (!event.trim()) {
      setError('请描述发生了什么')
      return
    }
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(await agentApi.act(characterId, event.trim()))
    } catch (e) {
      setError(e instanceof Error ? e.message : '决策失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      title={`让「${characterName}」行动`}
      subtitle="给角色一个情境，他会依据身份、人格、目标与记忆自主决定怎么做"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>关闭</Button>
          <Button loading={loading} onClick={() => void handleRun()}>
            {loading ? '角色思考中…' : '让他行动'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="发生了什么">
          <TextArea
            rows={3}
            value={event}
            onChange={(e) => setEvent(e.target.value)}
            placeholder="如：夜里，刺客突然从屋檐跃下，直取沈月。"
          />
        </Field>

        {loading && (
          <p className="text-sm text-stone-400">
            正在推演角色的决策，通常需要数秒…
          </p>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        {result && (
          <div className="space-y-3 rounded border border-stone-200 bg-stone-50/60 p-4">
            {result.violated_rules.length > 0 && (
              <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                模型原本的意图触及行为底线，已自行改为替代行动：
                {result.violated_rules.join('、')}
              </p>
            )}

            <div>
              <h4 className="text-xs tracking-wider text-stone-500">行动</h4>
              <p className="mt-1 text-sm text-stone-800">{result.action}</p>
            </div>

            {result.dialogue && (
              <div>
                <h4 className="text-xs tracking-wider text-stone-500">台词</h4>
                <p className="mt-1 text-sm text-stone-700">「{result.dialogue}」</p>
              </div>
            )}

            {result.reasoning && (
              <div>
                <h4 className="text-xs tracking-wider text-stone-500">决策理由</h4>
                <p className="mt-1 text-xs leading-5 text-stone-500">{result.reasoning}</p>
              </div>
            )}

            {result.emotion && (
              <div>
                <h4 className="text-xs tracking-wider text-stone-500">情绪变化</h4>
                <p className="mt-1 text-sm text-stone-700">
                  {result.emotion.primary_emotion}（强度 {result.emotion.intensity}）
                </p>
              </div>
            )}

            {result.memory_writes.length > 0 && (
              <div>
                <h4 className="text-xs tracking-wider text-stone-500">新增记忆</h4>
                <ul className="mt-1 space-y-1">
                  {result.memory_writes.map((m, i) => (
                    <li key={i} className="text-sm text-stone-700">
                      · {m.content}（重要度 {m.importance}）
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  )
}
