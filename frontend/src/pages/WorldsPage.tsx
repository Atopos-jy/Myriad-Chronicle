/** 世界列表页：浏览 / 新建 / 删除故事世界。 */

import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { Button } from '../components/ui/Button'
import { Empty, ErrorBar, Loading } from '../components/ui/Feedback'
import { WorldCreateDialog } from '../components/world/WorldCreateDialog'
import { useConfirm } from '@/hooks/useConfirm'
import { worldsApi } from '../services/worlds'
import { GENRE_LABEL, type WorldListItem } from '../types/domain'

function formatDate(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('zh-CN')
}

export function WorldsPage() {
  const { confirm, confirmationDialog } = useConfirm()
  const [worlds, setWorlds] = useState<WorldListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setWorlds(await worldsApi.list())
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载世界列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const handleDelete = async (world: WorldListItem) => {
    if (!(await confirm(`确定删除世界「${world.name}」？其下角色与关系会一并删除。`))) return
    try {
      await worldsApi.remove(world.id)
      setWorlds((prev) => prev.filter((w) => w.id !== world.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <header className="mb-8 flex items-end justify-between border-b border-stone-300 pb-5">
        <div>
          <h2 className="text-2xl tracking-widest text-stone-900">世界</h2>
          <p className="mt-1 text-sm text-stone-500">
            每一个世界都是一套独立规则下持续演化的故事时空
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>新建世界</Button>
      </header>

      {error && (
        <div className="mb-6">
          <ErrorBar message={error} onRetry={() => void load()} />
        </div>
      )}

      {loading ? (
        <Loading />
      ) : worlds.length === 0 ? (
        <Empty
          title="还没有世界"
          hint="创建第一个故事世界，开始塑造其中的角色与剧情"
          action={<Button onClick={() => setCreateOpen(true)}>新建世界</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {worlds.map((world) => (
            <Link
              key={world.id}
              to={`/worlds/${world.id}`}
              className="group relative rounded-lg border border-stone-200 bg-white p-5 transition hover:border-stone-400 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg tracking-wide text-stone-900">{world.name}</h3>
                <span className="shrink-0 rounded bg-stone-100 px-2 py-0.5 text-[11px] text-stone-500">
                  {GENRE_LABEL[world.genre] ?? world.genre}
                </span>
              </div>

              <p className="mt-2 line-clamp-3 min-h-12 text-sm leading-6 text-stone-500">
                {world.description || '暂无简介'}
              </p>

              <div className="mt-4 flex items-center justify-between text-xs text-stone-400">
                <span>{world.character_count} 位角色</span>
                <span>{formatDate(world.updated_at)}</span>
              </div>

              <Button variant="plain"
                type="button"
                onClick={(e) => {
                  // 阻止冒泡，否则会触发 Link 的跳转
                  e.preventDefault()
                  e.stopPropagation()
                  void handleDelete(world)
                }}
                className="absolute right-3 top-3 hidden text-xs text-stone-400 hover:text-red-600 group-hover:block"
              >
                删除
              </Button>
            </Link>
          ))}
        </div>
      )}

      {confirmationDialog}
      <WorldCreateDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(world) => setWorlds((prev) => [{ ...world, character_count: 0 }, ...prev])}
      />
    </div>
  )
}
