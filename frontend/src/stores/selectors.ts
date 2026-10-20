/**
 * 状态选择器：收敛订阅粒度，避免无关更新触发重渲染。
 * 返回新数组/对象的 selector 必须用 useShallow，否则 zustand v5 会无限重渲染。
 */

import { useShallow } from 'zustand/react/shallow'

import { useMyriadStore } from './useMyriadStore'

export const useSessionId = () => useMyriadStore((s) => s.sessionId)

export const useMessages = () => useMyriadStore((s) => s.messages)

export const useStreaming = () => useMyriadStore((s) => s.streaming)

/** 引用稳定（不变则同一引用），无需 useShallow。 */
export const useTimeline = () => useMyriadStore((s) => s.timeline)

/** 画布节点列表：由 nodeOrder 映射而来，返回新数组 → 必须 useShallow。 */
export const useNodeList = () =>
  useMyriadStore(useShallow((s) => s.nodeOrder.map((id) => s.nodes[id])))
