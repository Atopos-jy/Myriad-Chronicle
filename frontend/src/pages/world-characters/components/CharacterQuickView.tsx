import { Link } from 'react-router-dom'

import { CharacterMemories } from '@/components/character/CharacterMemories'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import type { Character } from '@/types/domain'

interface Props {
  worldId: string
  character: Character
  onClose: () => void
  onEdit: () => void
}

const SECTION_TITLE_CLASS = 'mb-3 text-sm text-[#292524]'

const FACTS_CLASS =
  'grid grid-cols-[90px_minmax(0,1fr)] gap-x-4 gap-y-2.5 ' +
  'max-[640px]:grid-cols-[70px_minmax(0,1fr)] max-[640px]:gap-2'

const FACT_TERM_CLASS = 'text-[#78716c]'

const FACT_VALUE_CLASS = 'm-0 whitespace-pre-wrap'

export function CharacterQuickView({ worldId, character, onClose, onEdit }: Props) {
  const { identity, personality } = character
  const archivePath = `/worlds/${worldId}/characters/${character.id}`

  return (
    <Modal
      open
      title={character.name}
      subtitle="人物快览 · 完整档案另开一页"
      onClose={onClose}
      footer={
        <>
          <Link
            to={archivePath}
            className="mr-auto inline-flex items-center rounded px-1 py-2 text-sm text-stone-600 transition hover:text-stone-900"
          >
            查看完整档案 →
          </Link>
          <Button onClick={onEdit}>编辑角色</Button>
        </>
      }
    >
      <Tabs
        defaultValue="profile"
        className="text-[13px] leading-[1.8] text-[#57534e] wrap-anywhere"
      >
        <TabsList aria-label="角色档案">
          <TabsTrigger value="profile">人物档案</TabsTrigger>
          <TabsTrigger value="memories">记忆</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-5 pt-5">
          <section>
            <h3 className={SECTION_TITLE_CLASS}>身份</h3>
            <dl className={FACTS_CLASS}>
              <dt className={FACT_TERM_CLASS}>职业</dt>
              <dd className={FACT_VALUE_CLASS}>{identity?.occupation || '未记载'}</dd>
              <dt className={FACT_TERM_CLASS}>年龄 / 性别</dt>
              <dd className={FACT_VALUE_CLASS}>
                {identity?.age ?? '未记载'} / {identity?.gender || '未记载'}
              </dd>
              <dt className={FACT_TERM_CLASS}>出身</dt>
              <dd className={FACT_VALUE_CLASS}>{identity?.origin || '未记载'}</dd>
              <dt className={FACT_TERM_CLASS}>公开身份</dt>
              <dd className={FACT_VALUE_CLASS}>{identity?.public_identity || '未记载'}</dd>
              <dt className={FACT_TERM_CLASS}>隐藏身份</dt>
              <dd className={FACT_VALUE_CLASS}>
                {identity?.hidden_identity.join('、') || '未记载'}
              </dd>
              <dt className={FACT_TERM_CLASS}>背景</dt>
              <dd className={FACT_VALUE_CLASS}>{identity?.background || '未记载'}</dd>
            </dl>
          </section>

          <section>
            <h3 className={SECTION_TITLE_CLASS}>人格</h3>
            <dl className={FACTS_CLASS}>
              <dt className={FACT_TERM_CLASS}>性格</dt>
              <dd className={FACT_VALUE_CLASS}>{personality?.traits.join('、') || '未记载'}</dd>
              <dt className={FACT_TERM_CLASS}>价值观</dt>
              <dd className={FACT_VALUE_CLASS}>{personality?.values.join('、') || '未记载'}</dd>
              <dt className={FACT_TERM_CLASS}>信念</dt>
              <dd className={FACT_VALUE_CLASS}>{personality?.beliefs.join('、') || '未记载'}</dd>
              <dt className={FACT_TERM_CLASS}>恐惧</dt>
              <dd className={FACT_VALUE_CLASS}>{personality?.fear.join('、') || '未记载'}</dd>
              <dt className={FACT_TERM_CLASS}>弱点</dt>
              <dd className={FACT_VALUE_CLASS}>{personality?.weakness.join('、') || '未记载'}</dd>
            </dl>
          </section>

          <section>
            <h3 className={SECTION_TITLE_CLASS}>目标</h3>
            {character.goals.length ? (
              <ul className="m-0 list-none p-0">
                {character.goals.map((goal, index) => (
                  <li
                    key={index}
                    className="my-2.5 rounded border border-[#e7e5e4] p-3"
                  >
                    <strong className="font-medium text-[#44403c]">
                      {goal.type === 'long' ? '长期' : '短期'} · {goal.description}
                    </strong>
                    <p>
                      {goal.status || '状态未记载'} · 进度 {goal.progress}%
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p>尚未记载目标。</p>
            )}
          </section>
        </TabsContent>

        <TabsContent value="memories" className="pt-5">
          <CharacterMemories worldId={worldId} characterId={character.id} />
        </TabsContent>
      </Tabs>
    </Modal>
  )
}
