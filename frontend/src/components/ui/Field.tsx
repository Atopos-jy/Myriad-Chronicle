/**
 * 表单基础件：标签 + 受控输入。
 *
 * 标签用 Radix Label，下拉用 Radix Select（键盘导航 / 类型筛选 / 浮层定位）。
 * 对外 API 与原生写法保持一致（options + value + onChange），调用方无需感知底层实现。
 */

import * as LabelPrimitive from '@radix-ui/react-label'
import * as SelectPrimitive from '@radix-ui/react-select'
import { TextArea as ThemesTextArea, TextField } from '@radix-ui/themes'
import {
  useId,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'

import { FieldIdContext, useFieldId } from './field-context'

const INPUT_CLASS =
  'w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 ' +
  'placeholder:text-stone-400 focus:border-stone-500 focus:outline-none ' +
  'disabled:bg-stone-100 disabled:text-stone-400'

/** Field 自动生成控件 id，内部控件消费它，实现点标签即聚焦。 */
interface FieldProps {
  label: string
  hint?: string
  children: ReactNode
  className?: string
  labelClassName?: string
}

/** 标签行 + 控件，纵向排布。 */
export function Field({ label, hint, children, className, labelClassName }: FieldProps) {
  const id = useId()
  return (
    <div className={className ?? 'block'}>
      <LabelPrimitive.Root
        htmlFor={id}
        className={labelClassName ?? 'mb-1 block text-xs tracking-wider text-stone-500'}
      >
        {label}
      </LabelPrimitive.Root>
      <FieldIdContext.Provider value={id}>{children}</FieldIdContext.Provider>
      {hint && <span className="mt-1 block text-[11px] text-stone-400">{hint}</span>}
    </div>
  )
}

interface TextInputProps extends ComponentPropsWithoutRef<typeof TextField.Root> {
  /** 紧凑编辑器和标签输入保留原有外观，由调用方提供完整样式。 */
  unstyled?: boolean
}

export function TextInput({ id, className, unstyled = false, ...props }: TextInputProps) {
  const fieldId = useFieldId()
  return (
    <TextField.Root
      {...props}
      id={id ?? fieldId}
      className={`ui-text-input ${unstyled ? '' : INPUT_CLASS} ${className ?? ''}`}
    />
  )
}

export function TextArea({
  id,
  className,
  ...props
}: ComponentPropsWithoutRef<typeof ThemesTextArea>) {
  const fieldId = useFieldId()
  return (
    <ThemesTextArea
      {...props}
      id={id ?? fieldId}
      className={`ui-text-area ${INPUT_CLASS} resize-y ${className ?? ''}`}
    />
  )
}

export interface SelectOption {
  value: string
  label: string
}

/** 与原生 change 事件同形，调用方仍可写 `onChange={(e) => ...e.target.value}`。 */
export interface SelectChangeEvent {
  target: { value: string }
}

interface SelectProps {
  options: SelectOption[]
  value?: string
  onChange?: (event: SelectChangeEvent) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  id?: string
  name?: string
  'aria-label'?: string
  unstyled?: boolean
}

/**
 * Radix Select 不允许空字符串作为 item value，而表单里「未指定」就是 ''。
 * 这里用哨兵值在内部转换，对外依旧是空串。
 */
const EMPTY_VALUE = '__ui_select_empty__'

const toInternal = (value: string) => (value === '' ? EMPTY_VALUE : value)
const toExternal = (value: string) => (value === EMPTY_VALUE ? '' : value)

const TRIGGER_CLASS =
  'flex items-center justify-between gap-2 text-left ' +
  'data-[state=open]:border-stone-500 disabled:cursor-not-allowed'

const ITEM_CLASS =
  'relative flex cursor-pointer select-none items-center rounded px-2 py-1.5 pr-7 text-sm text-stone-700 ' +
  'outline-none data-[highlighted]:bg-stone-100 data-[highlighted]:text-stone-900 ' +
  'data-[disabled]:pointer-events-none data-[disabled]:text-stone-300'

export function Select({
  options,
  value = '',
  onChange,
  placeholder = '请选择',
  disabled,
  className,
  id,
  name,
  'aria-label': ariaLabel,
  unstyled = false,
}: SelectProps) {
  const fieldId = useFieldId()
  const selected = options.find((option) => option.value === value)

  return (
    <SelectPrimitive.Root
      value={toInternal(value)}
      onValueChange={(next) => onChange?.({ target: { value: toExternal(next) } })}
      disabled={disabled}
      name={name}
    >
      <SelectPrimitive.Trigger
        id={id ?? fieldId}
        aria-label={ariaLabel}
        className={`${unstyled ? '' : INPUT_CLASS} ${TRIGGER_CLASS} ${className ?? ''}`}
      >
        <span className={`truncate ${selected ? '' : 'text-stone-400'}`}>
          {selected?.label ?? placeholder}
        </span>
        <SelectPrimitive.Icon className="shrink-0 text-stone-400">
          <ChevronDown />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className={
            'ui-select-content z-[60] min-w-[var(--radix-select-trigger-width)] overflow-hidden ' +
            'rounded border border-stone-200 bg-white shadow-lg ' +
            'max-h-[var(--radix-select-content-available-height)]'
          }
        >
          <SelectPrimitive.Viewport className="p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={toInternal(option.value)}
                className={ITEM_CLASS}
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-2 text-stone-600">
                  <Check />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

function ChevronDown() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M3 4.5 6 7.5 9 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function Check() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M2.5 6.2 4.8 8.5 9.5 3.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
