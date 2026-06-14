/**
 * 字符串处理工具
 */

/**
 * 从文本中提取所有资产编号
 * 支持多种格式：
 * - 连续格式：09001DY00000021602227871
 * - 分段格式：09001 DY 000000216 02227871
 * - 纯数字格式：0900100000021602227871
 */
export function extractAssetCodes(text: string): string[] {
  const codes: string[] = []
  
  // 清理文本
  const cleanedText = text
    .replace(/[\r\n\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  // 策略1: 匹配数字+字母+数字的组合（如 09001DY00000021602227871）
  const alphaNumericPattern = /(\d{3,}[A-Za-z]{1,4}\d{4,})/g
  const alphaNumericMatches = cleanedText.match(alphaNumericPattern) || []
  for (const match of alphaNumericMatches) {
    const cleanMatch = match.trim().toUpperCase()
    if (!codes.includes(cleanMatch)) {
      codes.push(cleanMatch)
    }
  }

  // 策略2: 匹配字母+数字的组合（如 DY000000216）
  const letterNumPattern = /([A-Za-z]{1,4}\d{6,})/g
  const letterNumMatches = cleanedText.match(letterNumPattern) || []
  for (const match of letterNumMatches) {
    const cleanMatch = match.trim().toUpperCase()
    if (!codes.includes(cleanMatch)) {
      codes.push(cleanMatch)
    }
  }

  // 策略3: 匹配纯数字长编码（如 0900100000021602227871）
  const longNumberPattern = /(\d{10,20})/g
  const longNumberMatches = cleanedText.match(longNumberPattern) || []
  for (const match of longNumberMatches) {
    if (!codes.includes(match)) {
      codes.push(match)
    }
  }

  // 策略4: 合并所有数字段（适用于分段显示的情况）
  const allNumbers = cleanedText.match(/\d{3,}/g) || []
  if (allNumbers.length >= 2) {
    const combined = allNumbers.join('')
    if (combined.length >= 10 && !codes.includes(combined)) {
      codes.push(combined)
    }
  }

  // 策略5: 合并数字和字母段（适用于 09001 DY 000000216 格式）
  const segments = cleanedText.split(/\s+/)
  const numLetterSegments: string[] = []
  for (const segment of segments) {
    const trimmed = segment.trim()
    // 数字段
    if (/^\d{3,}$/.test(trimmed)) {
      numLetterSegments.push(trimmed)
    }
    // 字母段（如 DY）
    else if (/^[A-Za-z]{1,4}$/.test(trimmed)) {
      numLetterSegments.push(trimmed.toUpperCase())
    }
  }
  if (numLetterSegments.length >= 2) {
    const combined = numLetterSegments.join('')
    if (combined.length >= 10 && !codes.includes(combined)) {
      codes.push(combined)
    }
  }

  // 过滤：确保至少有6位数字
  const filtered = codes.filter(code => {
    const digitCount = (code.match(/\d/g) || []).length
    return digitCount >= 6
  })

  // 去重并按长度排序（优先返回最长的）
  return [...new Set(filtered)].sort((a, b) => b.length - a.length)
}

/**
 * 安全截取文件名（不含扩展名）
 */
export function getFileNameWithoutExt(filename: string): string {
  const lastDot = filename.lastIndexOf('.')
  return lastDot > 0 ? filename.substring(0, lastDot) : filename
}

/**
 * 获取文件扩展名
 */
export function getFileExt(filename: string): string {
  const lastDot = filename.lastIndexOf('.')
  return lastDot > 0 ? filename.substring(lastDot) : ''
}