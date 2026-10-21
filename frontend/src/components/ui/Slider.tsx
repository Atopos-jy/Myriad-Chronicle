/**
 * 数值滑块：Radix Slider 提供键盘步进、Home/End、aria 语义，视觉沿用 stone。
 * 与原生 range 的差异：回调直接给 number，调用方不必再 Number() 转换。
 */

import * as SliderPrimitive from '@radix-ui/react-slider'

interface Props {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  /** 无可见标签时（如 Field 内）提供给读屏 */
  'aria-label'?: string
  className?: string
}

export function Slider({
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  className,
  'aria-label': ariaLabel,
}: Props) {
  return (
    <SliderPrimitive.Root
      className={`relative flex h-5 w-full touch-none items-center select-none ${
        disabled ? 'opacity-50' : ''
      } ${className ?? ''}`}
      value={[value]}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onValueChange={(values) => onValueChange(values[0] ?? min)}
    >
      <SliderPrimitive.Track className="relative h-1 w-full grow rounded-full bg-stone-200">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-stone-700" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        aria-label={ariaLabel}
        className={
          'block h-4 w-4 rounded-full border-2 border-stone-700 bg-white shadow-sm ' +
          'transition focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-1 ' +
          'focus-visible:outline-none'
        }
      />
    </SliderPrimitive.Root>
  )
}
