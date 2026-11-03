/**
 * 创世殿的分步定义（设计文档 5.3 与 `docs/design/创世殿-分步创建流程.png`）。
 *
 * 只被 `pages/world-create/` 使用，所以留在页面内，不进 `src/constants/`。
 *
 * 四步都必须能在当前表单里走完：草稿只存在页面内存，提交仍是最后一步一次
 * `POST /worlds`，没有草稿接口。因此「孕育众生」不在这一步里 —— 初始角色与
 * 关系的联合创建还没有事务契约，把它排成一步只会让用户走到一个过不去的关卡，
 * 创建完成后去众生谱补更实际。
 *
 * 前三个 key 与 `WorldEditorFields` 的 section 同名，页面据此选渲染哪一节；
 * 最后一个 `confirm` 不渲染字段，改渲染只读复核。
 */

export type GenesisStepKey = 'origin' | 'land' | 'law' | 'confirm'

/** 除复核步之外、能落到表单分区的步骤 */
export type GenesisFormStepKey = Exclude<GenesisStepKey, 'confirm'>

export interface GenesisStep {
  key: GenesisStepKey
  title: string
  hint: string
}

export const GENESIS_STEPS: GenesisStep[] = [
  { key: 'origin', title: '天地初定', hint: '世界之名、题材与本初的来历' },
  { key: 'land', title: '山河文明', hint: '时代、风土、力量与地理' },
  { key: 'law', title: '天地法则', hint: '生死的界限、力量的禁忌与人间秩序' },
  { key: 'confirm', title: '开启纪元', hint: '复核设定，落笔成世' },
]

/** 复核步没有字段可渲染，调用方据此走只读分支。 */
export function isFormStep(key: GenesisStepKey): key is GenesisFormStepKey {
  return key !== 'confirm'
}
