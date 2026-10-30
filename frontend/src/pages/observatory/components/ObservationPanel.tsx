import { ArrowUpRight, BookOpen, MapPin, Users, X } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import {
  CREATOR_EYEBROW,
  CREATOR_ICON_BUTTON,
  CREATOR_PANEL_LINK,
} from '@/constants/creator-theme'
import { RULE_LABEL } from '@/constants/world'
import type { Chapter, Character, World } from '@/types/domain'

export type Panel = 'characters' | 'settings' | 'history' | null

interface Props {
  panel: Panel
  world: World
  characters: Character[]
  chapters: Chapter[]
  selected: Character | null
  onSelect: (character: Character | null) => void
  onClose: () => void
}

/** 悬浮观察面板：众生 / 法则 / 命运三条支线。 */
export function ObservationPanel({
  panel,
  world,
  characters,
  chapters,
  selected,
  onSelect,
  onClose,
}: Props) {
  if (!panel) return null
  const title =
    panel === 'characters' ? '众生谱' : panel === 'settings' ? '天地法则' : '命运长河'

  return (
    <section
      className="absolute top-[78px] left-6 z-2 flex max-h-[calc(100%-290px)] w-[340px] flex-col rounded-[5px] border border-[#c9a66e55] bg-[#0c181df2] shadow-[0_12px_40px_#0004] backdrop-blur-xl max-[760px]:top-20 max-[760px]:right-[74px] max-[760px]:left-3.5 max-[760px]:max-h-[440px] max-[760px]:w-auto"
      aria-label={title}
    >
      <header className="flex items-center justify-between border-b border-[#c9a66e36] px-5 py-[19px] max-[760px]:p-3.5">
        <div>
          <p className={`${CREATOR_EYEBROW} text-[8px]! tracking-[1.5px]! max-[760px]:hidden`}>
            {panel === 'characters'
              ? 'LIVES WITH THEIR OWN WILL'
              : panel === 'settings'
                ? 'THE LAWS OF THIS WORLD'
                : 'TRACES OF TIME'}
          </p>
          <h2 className="mt-1.5 text-[23px] font-normal tracking-[4px] max-[760px]:text-xl">
            {title}
          </h2>
        </div>
        <Button
          variant="plain"
          className={CREATOR_ICON_BUTTON}
          aria-label="关闭观察面板"
          onClick={onClose}
        >
          <X size={18} />
        </Button>
      </header>

      <div className="overflow-y-auto px-5 py-[18px] text-xs leading-[1.9] text-[#bac3bb] [scrollbar-color:#685f4b_transparent] [scrollbar-width:thin] max-[760px]:p-3.5 [&_h4]:mt-[18px] [&_h4]:text-xs [&_h4]:text-[#d6bc90] [&_p]:my-3">
        {panel === 'characters' && (
          <>
            <p className="mt-0 mb-[18px] text-[11px] leading-[1.9] text-[#b5a68c]">
              {characters.length} 位众生，各自走向命运。
            </p>

            <div className="flex flex-col gap-2">
              {characters.map((character) => (
                <Button
                  variant="plain"
                  key={character.id}
                  className={`flex min-h-21 w-full items-center justify-start gap-3 rounded-[3px] border px-3 py-3 text-left whitespace-normal ${
                    selected?.id === character.id
                      ? 'border-[#ba985d] bg-[#ba985d13]'
                      : 'border-[#b194632e] bg-[#eee0b804]'
                  } text-[#d5cfbb] max-[760px]:gap-2 max-[760px]:p-2`}
                  onClick={() => onSelect(selected?.id === character.id ? null : character)}
                  aria-expanded={selected?.id === character.id}
                >
                  <span className="grid size-[42px] shrink-0 place-items-center border border-[#a387535b] bg-[linear-gradient(140deg,#4c4b3c,#252f30)] text-2xl text-[#d8be92] max-[760px]:size-[32px] max-[760px]:text-[21px]">
                    {character.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1 [&_small]:flex [&_small]:items-center [&_small]:gap-1 [&_small]:text-[10px] [&_small]:leading-[1.8] [&_small]:text-[#a0aba3] [&_strong]:text-base [&_strong]:font-normal [&_strong]:tracking-[2px]">
                    <strong>{character.name}</strong>
                    <small>
                      {character.identity?.occupation || '身份未设定'} ·{' '}
                      {character.emotion_state?.primary_emotion || '情绪未记录'}
                    </small>
                    <small>
                      <MapPin size={11} aria-hidden />{' '}
                      {character.runtime_state?.location || '行踪未记录'}
                    </small>
                  </span>
                  <ArrowUpRight size={15} aria-hidden className="max-[760px]:hidden" />
                </Button>
              ))}
            </div>

            {!characters.length && (
              <p className="flex flex-col items-center gap-[18px] py-6 text-center">
                <Users size={24} aria-hidden />
                此间尚无众生，先赋予世界第一个生命。
              </p>
            )}

            {selected && (
              <div className="pt-[18px] pb-2">
                <h3 className="text-sm font-normal tracking-[2px] text-[#d6bc90]">
                  {selected.name} · 人物档案
                </h3>
                <p>{selected.identity?.background || '此人的来历，尚待书写。'}</p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.personality?.traits.map((trait) => (
                    <span
                      key={trait}
                      className="rounded-[2px] border border-[#ac94684f] px-[7px] py-px text-[10px] text-[#cab99b]"
                    >
                      {trait}
                    </span>
                  ))}
                </div>
                <h4>心之所向</h4>
                {selected.goals.length ? (
                  selected.goals.map((goal, i) => (
                    <p key={`${goal.description}-${i}`}>
                      {goal.description} <small>· {goal.progress}%</small>
                    </p>
                  ))
                ) : (
                  <p>尚未设定目标</p>
                )}
              </div>
            )}

            <Link className={CREATOR_PANEL_LINK} to={`/worlds/${world.id}/characters`}>
              前往众生谱 · 管理人物 <ArrowUpRight size={14} />
            </Link>
          </>
        )}

        {panel === 'settings' && (
          <>
            <p className="mt-0 mb-[18px] text-[11px] leading-[1.9] text-[#b5a68c]">
              天地有其法，万物循其道。
            </p>
            <h3 className="text-sm font-normal tracking-[2px] text-[#d6bc90]">世界背景</h3>
            <p>{world.description || '尚未记述世界背景。'}</p>
            <dl className="grid grid-cols-[40px_1fr] gap-3 py-[18px] [&_dd]:m-0 [&_dt]:text-[#a7977a]">
              <dt>时代</dt>
              <dd>{world.setting.era || '未设定'}</dd>
              <dt>地域</dt>
              <dd>{world.setting.geography?.join('、') || '未设定'}</dd>
              <dt>文明</dt>
              <dd>{world.setting.culture || '未设定'}</dd>
            </dl>
            <h3 className="text-sm font-normal tracking-[2px] text-[#d6bc90]">世界规则</h3>
            {Object.entries(world.rules).map(([key, value]) => (
              <div key={key} className="border-b border-[#b1946320] py-3">
                <h4 className="m-0 mt-0 mb-[7px]! text-xs font-normal text-[#d9c197]">
                  {RULE_LABEL[key] ?? key}
                </h4>
                <p className="m-0!">{value}</p>
              </div>
            ))}
            {!Object.keys(world.rules).length && <p>尚未定义世界规则。</p>}
          </>
        )}

        {panel === 'history' && (
          <>
            <p className="mt-0 mb-[18px] text-[11px] leading-[1.9] text-[#b5a68c]">
              这里展示已有章节记录；历史回溯与分支尚未接入。
            </p>
            <ol className="m-0 list-none border-l border-[#c9a66e4a] py-0 pr-0 pl-[15px] [&_h3]:my-[7px] [&_h3]:text-[15px] [&_h3]:font-normal [&_h3]:tracking-[2px] [&_h3]:text-[#ddd1b8] [&_li]:relative [&_li]:pb-6 [&_li]:before:absolute [&_li]:before:top-2 [&_li]:before:-left-[18px] [&_li]:before:size-[5px] [&_li]:before:rotate-45 [&_li]:before:border [&_li]:before:border-[#c9a66e] [&_li]:before:bg-[#152024] [&_li]:before:content-[''] [&_p]:m-0 [&_small]:text-[10px] [&_small]:text-[#ac9c7d]">
              {[...chapters]
                .sort((a, b) => b.chapter_index - a.chapter_index)
                .map((chapter) => (
                  <li key={chapter.id}>
                    <small>
                      第 {chapter.chapter_index} 章 ·{' '}
                      {chapter.state === 'CHAPTER_END' ? '已结束' : '未结束'}
                    </small>
                    <h3>{chapter.title || '无题'}</h3>
                    <p>{chapter.summary || '尚无章节总结。'}</p>
                  </li>
                ))}
            </ol>
            {!chapters.length && (
              <p className="flex flex-col items-center gap-[18px] py-6 text-center">
                <BookOpen size={24} aria-hidden />
                长河初起，尚无历史记录。
              </p>
            )}
            <Link className={CREATOR_PANEL_LINK} to={`/worlds/${world.id}/events`}>
              查看天机录 · 追溯行动 <ArrowUpRight size={14} />
            </Link>
          </>
        )}
      </div>
    </section>
  )
}
