export function savedTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '保存时间未记录'
  return date.toLocaleString('zh-CN', { hour12: false })
}
