/**
 * 日期格式化工具
 */

/**
 * 格式化日期为可读字符串
 * @param date - 日期对象，默认当前时间
 * @param format - 格式：'time' | 'full'，默认 'time'
 */
export function formatDate(date: Date = new Date(), format: 'time' | 'full' = 'time'): string {
  const pad = (n: number) => n.toString().padStart(2, '0')
  const h = pad(date.getHours())
  const m = pad(date.getMinutes())
  const s = pad(date.getSeconds())

  if (format === 'time') {
    return `${h}:${m}:${s}`
  }

  const y = date.getFullYear()
  const mo = pad(date.getMonth() + 1)
  const d = pad(date.getDate())
  return `${y}-${mo}-${d} ${h}:${m}:${s}`
}
