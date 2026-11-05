import type { Chapter } from '@/types/domain'

/** 史书馆与阅读器共用篇目名称，不将摘要或流程状态解释成正文。 */
export function chapterName(chapter: Chapter): string {
  return chapter.title.trim() || '未题名'
}

export function chapterNumber(chapter: Chapter): string {
  return `第 ${chapter.chapter_index} 章`
}

