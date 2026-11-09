import { useState } from 'react'
import { CircleHelp, Feather, History, Plus, Settings2, Sparkles, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { useWorldWorkspace } from '@/layouts/world-workspace-context'
import { eventRecords } from '@/utils/worldPresentation'

import { ObservationPanel, type Panel } from './components/ObservationPanel'
import { OraclePreview } from './components/OraclePreview'
import { WorldEvents } from './components/WorldEvents'
import { WorldScene } from './components/WorldScene'
import { WorldStepDialog } from './components/WorldStepDialog'

/** 观天台：场景为主体，其余界面悬浮于世界之上。 */
export function ObservatoryPage() {
  const { world, characters, chapters, relationships, events, reload } = useWorldWorkspace()
  const [panel, setPanel] = useState<Panel>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [eventsOpen, setEventsOpen] = useState(true)
  const [oracleOpen, setOracleOpen] = useState(false)
  const [stepOpen, setStepOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const selected = characters.find((c) => c.id === selectedId) ?? null
  const latestStarted = chapters.reduce((latest, chapter) =>
    chapter.state === 'IDLE' ? latest : Math.max(latest, chapter.chapter_index), 0)
  const awaitingChoice = chapters.find((chapter) => chapter.state === 'USER_CHOICE' && chapter.chapter_index === latestStarted)
  const toggle = (next: Panel) => setPanel(panel === next ? null : next)

  return (
    <div>
      <div className="relative h-[calc(100dvh-76px)] min-h-[700px] overflow-hidden bg-[#17242a] max-[760px]:h-auto max-[760px]:min-h-[800px] max-[760px]:pt-[570px]">
        <WorldScene world={world} zoom={zoom} onZoom={setZoom} />

        <div
          className="absolute top-[22px] left-[25px] flex gap-2 max-[760px]:top-[18px] max-[760px]:left-3.5"
          aria-label="画布快捷工具"
        >
          {(
            [
              ['characters', '人物快览', Users],
              ['history', '历史快览', History],
            ] as const
          ).map(([target, label, Icon]) => (
            <Button
              variant="plain"
              key={target}
              aria-pressed={panel === target}
              onClick={() => toggle(target)}
              className="inline-flex min-h-10! items-center gap-2! rounded border border-[#b8986355] bg-[#0d191fdf] px-[13px]! py-[9px]! text-[11px] text-[#e4d0ac] backdrop-blur-md aria-pressed:border-[#d7b279] aria-pressed:bg-[#2c2a22ed] max-[760px]:px-2.5! max-[760px]:py-[9px]! max-[760px]:text-[10px]"
            >
              <Icon size={16} aria-hidden />
              {label}
            </Button>
          ))}
        </div>

        <aside
          className="absolute top-[120px] right-[22px] flex w-[66px] flex-col items-stretch gap-1.5 rounded-[5px] border border-[#c9a66e55] bg-[#0c181de8] px-[5px] pt-3.5 pb-2 backdrop-blur-md max-[760px]:top-20 max-[760px]:right-3.5 max-[760px]:w-12 [&>:is(a,button)]:flex [&>:is(a,button)]:min-h-[67px] [&>:is(a,button)]:flex-col [&>:is(a,button)]:items-center [&>:is(a,button)]:justify-center [&>:is(a,button)]:gap-1.5 [&>:is(a,button)]:border-t [&>:is(a,button)]:border-[#b28a482b] [&>:is(a,button)]:py-[7px] [&>:is(a,button)]:text-[11px] [&>:is(a,button)]:text-[#dcc8a6] [&>:is(a,button):hover]:bg-[#c9a66e12] [&>:is(a,button):hover]:text-[#ffe0a5] [&_small]:text-[9px] [&_small]:text-[#9fa99d] [&_strong]:font-normal [&_strong]:tracking-[2px] [&>span]:self-center [&>span]:pb-3 [&>span]:text-[11px] [&>span]:tracking-[5px] [&>span]:text-[#bdac8c] [&>span]:[writing-mode:vertical-rl] max-[760px]:[&>span]:text-[9px] max-[760px]:[&>span]:tracking-[3px] max-[760px]:[&>:is(a,button)]:text-[10px]"
          aria-label="主神权柄"
        >
          <span>主神权柄</span>
          <Button variant="plain" onClick={() => setOracleOpen(true)}>
            <Sparkles size={22} strokeWidth={1.2} aria-hidden />
            <strong>神谕</strong>
          </Button>
          <Link to={`/worlds/${world.id}/characters?create=1`}>
            <Plus size={22} strokeWidth={1.2} aria-hidden />
            <strong>造物</strong>
          </Link>
          <Link to={`/worlds/${world.id}/settings`}>
            <Settings2 size={22} strokeWidth={1.2} aria-hidden />
            <strong>规则</strong>
          </Link>
          <Button variant="plain" onClick={() => setStepOpen(true)}>
            <Feather size={22} strokeWidth={1.2} aria-hidden />
            <strong>推演</strong>

          </Button>
        </aside>

        <ObservationPanel
          panel={panel}
          world={world}
          characters={characters}
          chapters={chapters}
          selected={selected}
          onSelect={(c) => setSelectedId(c?.id ?? null)}
          onClose={() => setPanel(null)}
        />

        <div className="absolute bottom-[241px] left-7 flex items-center gap-[7px] text-[10px] text-[#dccfb7] [text-shadow:0_1px_4px_#000] max-[760px]:top-[540px] max-[760px]:bottom-auto max-[760px]:left-5 max-[760px]:text-[9px]">
          <CircleHelp size={13} aria-hidden /> 世界通过手动推演推进
        </div>

        <WorldEvents
          events={eventRecords(events, chapters, characters)}
          open={eventsOpen}
          onToggle={() => setEventsOpen(!eventsOpen)}
          characterCount={characters.length}
          relationshipCount={relationships.length}
          chapterCount={chapters.length}
        />
      </div>

      {oracleOpen && (
        <OraclePreview
          characters={characters}
          worldId={world.id}
          onSaved={() => void reload()}
          onClose={() => setOracleOpen(false)}
        />
      )}

      {stepOpen && <WorldStepDialog worldId={world.id} awaitingChoice={awaitingChoice} onSaved={() => void reload()} onClose={() => setStepOpen(false)} />}
    </div>
  )
}
