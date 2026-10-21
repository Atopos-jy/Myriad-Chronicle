/**
 * Field 与内部控件的 id 通道：Field 生成 id 放进 context，
 * TextInput / Select 等控件自动消费，实现「点标签即聚焦」。
 * 单独成文件，避免组件文件混合导出触发 fast-refresh 警告。
 */

import { createContext, useContext } from 'react'

export const FieldIdContext = createContext<string | undefined>(undefined)

export function useFieldId() {
  return useContext(FieldIdContext)
}
