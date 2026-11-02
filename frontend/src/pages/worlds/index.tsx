import { useCallback, useEffect, useState } from 'react'
import { Plus, Search, SlidersHorizontal } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { Select, TextInput } from '@/components/ui/Field'
import { PageContainer } from '@/components/ui/PageContainer'
import {
  CREATOR_EMPTY,
  CREATOR_ERROR,
  CREATOR_EYEBROW,
  CREATOR_OUTLINE_BUTTON,
  CREATOR_SEARCH,
  CREATOR_SEARCH_INPUT,
  CREATOR_SELECT,
} from '@/constants/creator-theme'
import { GENRE_OPTIONS } from '@/constants/world'
import { useConfirm } from '@/hooks/useConfirm'
import { worldsApi } from '@/services/worlds'
import type { WorldListItem } from '@/types/domain'

import { CreationHero } from './components/CreationHero'
import { CreatorWorldCard } from './components/CreatorWorldCard'

/** 造境首页：横幅 + 我的世界列表。 */
export function MyWorldsPage() {
  const navigate = useNavigate()
  const [worlds, setWorlds] = useState<WorldListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useSearchParams()
  const { confirm, confirmationDialog } = useConfirm()
  const keyword = params.get('q') ?? ''
  const genre = params.get('genre') ?? ''

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setWorlds(await worldsApi.list())
    } catch (e) {
      setError(e instanceof Error ? e.message : '未能载入你的世界')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    worldsApi
      .list()
      .then((items) => {
        if (active) setWorlds(items)
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : '未能载入你的世界')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const remove = async (world: WorldListItem) => {
    if (
      !(await confirm(
        `删除「${world.name}」会同时删除其角色、关系和历史记录，无法撤销。确定删除？`,
      ))
    ) {
      return
    }
    try {
      await worldsApi.remove(world.id)
      setWorlds((prev) => prev.filter((item) => item.id !== world.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败')
    }
  }

  const visible = worlds.filter(
    (w) =>
      (!genre || w.genre === genre) &&
      `${w.name} ${w.description}`.toLowerCase().includes(keyword.trim().toLowerCase()),
  )

  return (
    <>
      <CreationHero
        onCreate={() => navigate('/worlds/new')}
        worldCount={worlds.length}
        characterCount={worlds.reduce((sum, w) => sum + w.character_count, 0)}
      />

      <PageContainer width="wide" className="pt-9 pb-0 max-[760px]:pt-[27px]">
        <section aria-labelledby="my-worlds-title">
          <header className="flex items-center justify-between gap-[18px] max-[760px]:gap-3">
          <div>
            <p className={CREATOR_EYEBROW}>THE WORLDS YOU CREATED</p>
            <h2
              id="my-worlds-title"
              className="mt-[9px] mb-0 text-[25px] font-medium tracking-[4px] max-[760px]:text-[23px] [&>span]:ml-3.5 [&>span]:text-[11px] [&>span]:font-normal [&>span]:tracking-[1px] [&>span]:text-[#929b98] max-[760px]:[&>span]:hidden"
            >
              我的世界 <span>由你开辟，各自生长</span>
            </h2>
          </div>
          <Button
            variant="plain"
            className={CREATOR_OUTLINE_BUTTON}
            onClick={() => navigate('/worlds/new')}
          >
            <Plus size={16} aria-hidden /> 开辟新天地
          </Button>
        </header>

        <div className="my-6 flex items-center gap-[18px] border-b border-[#c9a66e23] pb-5 max-[760px]:flex-wrap max-[760px]:gap-3">
          <div className={`${CREATOR_SEARCH} max-[760px]:w-full`}>
            <Search size={16} aria-hidden />
            <TextInput
              unstyled
              aria-label="搜索我的世界"
              placeholder="寻一方天地…"
              value={keyword}
              onChange={(e) => setParam('q', e.target.value)}
              className={CREATOR_SEARCH_INPUT}
            />
          </div>
          <div className="flex items-center gap-[9px] text-[#b7b5aa]">
            <SlidersHorizontal size={15} aria-hidden />
            <Select
        tone="dark"
              unstyled
              aria-label="世界题材"
              className={CREATOR_SELECT}
              value={genre}
              options={[{ value: '', label: '全部题材' }, ...GENRE_OPTIONS]}
              onChange={(e) => setParam('genre', e.target.value)}
            />
          </div>
          <span className="ml-auto text-[11px] text-[#89928f] max-[760px]:text-[10px]">
            共 {visible.length} 个世界
          </span>
        </div>

        {error && (
          <div className={CREATOR_ERROR} role="alert">
            {error}
            <Button variant="plain" onClick={() => void load()}>
              重新加载
            </Button>
          </div>
        )}

        {loading ? (
          <p className={CREATOR_EMPTY} role="status">
            正在寻访你的诸天万界…
          </p>
        ) : (
          !error && (
            <div className="grid grid-cols-3 gap-6 max-[1100px]:grid-cols-2 max-[1100px]:gap-[18px] max-[760px]:grid-cols-1 min-[1700px]:grid-cols-4">
              {visible.map((world) => (
                <CreatorWorldCard
                  key={world.id}
                  world={world}
                  onDelete={(w) => void remove(w)}
                />
              ))}

              {!keyword && !genre && (
                <Button
                  variant="plain"
                  className="flex h-full! min-h-[360px]! flex-col items-center justify-center rounded-[5px] border border-dashed border-[#a78b6054] bg-[radial-gradient(ellipse_at_50%_45%,#ae8a4910,transparent_70%)] text-[#baac95] whitespace-normal hover:border-[#d4b782] hover:bg-[#c4ab7808] max-[760px]:min-h-[290px]! [&>span]:mb-5 [&>span]:grid [&>span]:size-[60px] [&>span]:place-items-center [&>span]:rounded-full [&>span]:border [&>span]:border-[#b5966150] [&>span]:text-[#d4b782] [&_strong]:text-[21px] [&_strong]:font-normal [&_strong]:tracking-[4px] [&_small]:mt-3 [&_small]:text-xs [&_small]:text-[#8e9b99] [&_em]:mt-7 [&_em]:flex [&_em]:items-center [&_em]:gap-2 [&_em]:text-[11px] [&_em]:not-italic [&_em]:text-[#d4b782]"
                  onClick={() => navigate('/worlds/new')}
                >
                  <span>
                    <Plus size={26} strokeWidth={1} aria-hidden />
                  </span>
                  <strong>下一方天地</strong>
                  <small>一缕念想，也能成为一个世界</small>
                  <em>
                    开始创世 <Plus size={13} aria-hidden />
                  </em>
                </Button>
              )}

              {!visible.length && (keyword || genre) && (
                <div className={CREATOR_EMPTY}>
                  <p>尚未寻到这方天地</p>
                  <Button
                    variant="plain"
                    className={CREATOR_OUTLINE_BUTTON}
                    onClick={() => setParams(new URLSearchParams(), { replace: true })}
                  >
                    清除筛选
                  </Button>
                </div>
              )}
            </div>
          )
        )}
        </section>

        <footer className="mt-[25px] flex items-center justify-between border-t border-[#ae916028] py-6 text-xs tracking-[3px] text-[#88908a] max-[760px]:flex-col max-[760px]:gap-3 max-[760px]:text-center [&>small]:text-[10px] [&>small]:tracking-[2px]">
          <span>万物有始，故事无终。</span>
          <small>万象境 · AI 世界模拟平台</small>
        </footer>
      </PageContainer>

      {confirmationDialog}
    </>
  )
}
