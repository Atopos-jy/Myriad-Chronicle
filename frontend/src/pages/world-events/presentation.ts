/** 保存时间只作公历展示，不转换为世界纪年。 */
export function recordedTime(value: string, part: 'date' | 'time' | 'full' = 'full'): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '保存时间未记录'
  if (part === 'date') return date.toLocaleDateString('zh-CN')
  if (part === 'time') return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
  return date.toLocaleString('zh-CN', { hour12: false })
}
