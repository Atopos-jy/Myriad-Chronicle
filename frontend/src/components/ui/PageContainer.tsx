/**
 * 页面内容容器：统一左右留白与最大宽度。
 *
 * 外壳（CreatorShell / WorldWorkspace）只负责顶栏与整体底色，正文边界交给这里，
 * 页面只需声明「多宽」，不再各写一套 `max-w-*` + `px-*`。
 *
 * 纵向节奏（`pt-*` / `pb-*`）留在页面自身：各页首屏高度与信息密度不同，
 * 强行统一反而要写一堆覆盖。这里只收口横向，避免内容区左右边缘随页面跳动。
 */

import type { ReactNode } from 'react'

/** 宽度档位：对齐现有三档设计稿，不新增零散数值 */
const WIDTH = {
  /** 首页类列表：我的世界、诸天万界 */
  wide: 'max-w-[1680px]',
  /** 常规内容页：创世殿、众生谱、天机录 */
  default: 'max-w-[1440px]',
  /** 单列表单：世界设定 */
  narrow: 'max-w-[1080px]',
} as const

export type PageWidth = keyof typeof WIDTH

interface Props {
  width?: PageWidth
  /** 纵向留白等页面级差异，从这里补 */
  className?: string
  children: ReactNode
}

export function PageContainer({ width = 'default', className = '', children }: Props) {
  return (
    <div
      className={`mx-auto w-full px-[clamp(20px,6vw,96px)] max-[600px]:px-4 ${WIDTH[width]} ${className}`}
    >
      {children}
    </div>
  )
}
