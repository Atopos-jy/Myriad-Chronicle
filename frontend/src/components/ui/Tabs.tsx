/**
 * 标签页：Radix Tabs 提供方向键切换、aria-selected / aria-controls 关联。
 * 视觉沿用「下划线高亮」的字典型标签栏。
 */

import * as TabsPrimitive from '@radix-ui/react-tabs'
import type { ComponentPropsWithoutRef } from 'react'

export const Tabs = TabsPrimitive.Root

export function TabsList({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.List>) {
  return <TabsPrimitive.List className={`flex gap-1 border-b border-stone-200 ${className ?? ''}`} {...props} />
}

export function TabsTrigger({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={
        '-mb-px border-b-2 border-transparent px-4 py-2 text-sm text-stone-500 transition ' +
        'hover:text-stone-800 focus-visible:ring-2 focus-visible:ring-stone-300 focus-visible:outline-none ' +
        'data-[state=active]:border-stone-800 data-[state=active]:text-stone-900 ' +
        `${className ?? ''}`
      }
      {...props}
    />
  )
}

export function TabsContent({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={`focus-visible:ring-2 focus-visible:ring-stone-300 focus-visible:outline-none ${className ?? ''}`}
      {...props}
    />
  )
}
