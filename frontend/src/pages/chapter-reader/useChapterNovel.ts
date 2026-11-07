import { useEffect, useRef, useState } from 'react'
import { storyApi } from '@/services/story'
import type { ChapterNovel } from '@/types/domain'

export function useChapterNovel(chapterId: string | undefined) {
  const [novel, setNovel] = useState<ChapterNovel | null>(null)
  const [loading, setLoading] = useState(Boolean(chapterId))
  const [compiling, setCompiling] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [readAttempt, setReadAttempt] = useState(0)
  const [readFailed, setReadFailed] = useState(false)
  const pending = useRef(false)

  useEffect(() => {
    if (!chapterId) return
    let active = true
    storyApi.getNovel(chapterId).then((result) => {
      if (active) setNovel(result)
    }).catch((reason: unknown) => {
      if (!active) return
      setReadFailed(true)
      setError(reason instanceof Error ? reason.message : '无法读取正文')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [chapterId, readAttempt])

  const retryRead = () => {
    setLoading(true)
    setReadFailed(false)
    setError(null)
    setReadAttempt((previous) => previous + 1)
  }

  const compile = async () => {
    if (!chapterId || loading || readFailed || novel || pending.current) return
    pending.current = true
    setCompiling(true)
    setError(null)
    try {
      setNovel(await storyApi.compileNovel(chapterId))
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : '正文编纂失败')
    } finally {
      pending.current = false
      setCompiling(false)
    }
  }

  return { novel, loading, compiling, error, readFailed, retryRead, compile }
}
