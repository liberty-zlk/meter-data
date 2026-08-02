/**
 * 新旧表匹配服务
 * 根据 OCR 识别出的资产编号与 Excel 表格中的数据进行匹配
 *
 * 匹配规则：
 * - 照片资产编号 = Excel中的"资产编号"列 → 旧表
 * - 照片资产编号 = Excel中的"更换后资产号"列 → 新表
 * - 同一照片识别出2个编码，分别在旧表和新表列 → 新旧合表
 * - 未匹配到 → 未识别
 */
import type { MeterRecognitionResult, MatchRecord, MeterType } from '../types/meter.types'
import type { ExcelRow } from '../types/excel.types'

/** 匹配规则结果 */
interface MatchRuleResult {
  /** 匹配到的用户编号 */
  userId: string | null
  /** 电表类型 */
  meterType: MeterType
  /** 对应的 Excel 行 */
  matchedRow: ExcelRow | null
}

/**
 * 标准化资产编号用于比较（去空格、转大写）
 */
function normalizeCode(code: string): string {
  return code.replace(/\s+/g, '').toUpperCase().trim()
}

/**
 * 合并模块资产（来自 OCR 识别结果，去重）
 * @param existing - 已累积的模块资产字符串（逗号分隔），可为 undefined
 * @param codes - 本次识别到的模块资产列表
 * @returns 去重合并后的逗号分隔字符串
 */
function mergeModuleAsset(existing: string | undefined, codes: string[]): string {
  const set = new Set<string>()
  if (existing) {
    existing.split(/[,，]\s*/).forEach(s => {
      const v = s.trim()
      if (v) set.add(v)
    })
  }
  codes.forEach(c => set.add(c))
  return [...set].join(', ')
}

/**
 * 判断资产编号属于新表还是旧表
 *
 * 匹配规则（精确匹配）：
 * - 资产编号匹配 Excel 中的 oldAssetCode（资产编号）→ 旧表
 * - 更换后资产号匹配 Excel 中的 newAssetCode（更换后资产号）→ 新表
 */
function classifyAssetCode(
  rows: ExcelRow[],
  code: string
): { type: 'new' | 'old' | 'unknown'; row: ExcelRow | null } {
  const normalizedCode = normalizeCode(code)

  if (!normalizedCode) {
    return { type: 'unknown', row: null }
  }

  console.log('[匹配] 查找编码:', normalizedCode)

  for (const row of rows) {
    // 精确匹配旧表（资产编号）
    const oldCode = normalizeCode(row.oldAssetCode || '')
    if (oldCode && oldCode === normalizedCode) {
      console.log('[匹配] 匹配到旧表，用户编号:', row.userId, '资产编号:', row.oldAssetCode)
      return { type: 'old', row }
    }

    // 精确匹配新表（更换后资产号）
    const newCode = normalizeCode(row.newAssetCode || '')
    if (newCode && newCode === normalizedCode) {
      console.log('[匹配] 匹配到新表，用户编号:', row.userId, '更换后资产号:', row.newAssetCode)
      return { type: 'new', row }
    }
  }

  console.log('[匹配] 未匹配到:', normalizedCode)
  return { type: 'unknown', row: null }
}

/**
 * 匹配单个识别结果
 * 规则：
 * 1. 照片识别出的资产编号 ∈ Excel 旧表列（资产编号）→ 旧表
 * 2. 照片识别出的资产编号 ∈ Excel 新表列（更换后资产号）→ 新表
 * 3. 同一照片识别出 2 个资产编号，分别在新旧表中 → 新旧合表
 * 4. 未匹配到 → 未识别
 */
export function matchSingleResult(
  result: MeterRecognitionResult,
  excelRows: ExcelRow[]
): MatchRuleResult {
  const codes = result.assetCodes

  if (codes.length === 0) {
    return { userId: null, meterType: 'unknown' as MeterType, matchedRow: null }
  }

  // 分类每个资产编号
  const classifications = codes.map(code => ({
    code,
    ...classifyAssetCode(excelRows, code),
  }))

  const newMatches = classifications.filter(c => c.type === 'new')
  const oldMatches = classifications.filter(c => c.type === 'old')

  // 规则 3: 同时匹配到新表和旧表 → 新旧合表
  if (newMatches.length > 0 && oldMatches.length > 0) {
    const row = newMatches[0]?.row || oldMatches[0]?.row
    return {
      userId: row?.userId || null,
      meterType: 'combined' as MeterType,
      matchedRow: row,
    }
  }

  // 规则 1: 匹配到新表（更换后资产号）
  if (newMatches.length > 0) {
    const row = newMatches[0]?.row
    return {
      userId: row?.userId || null,
      meterType: 'new' as MeterType,
      matchedRow: row,
    }
  }

  // 规则 2: 匹配到旧表（资产编号）
  if (oldMatches.length > 0) {
    const row = oldMatches[0]?.row
    return {
      userId: row?.userId || null,
      meterType: 'old' as MeterType,
      matchedRow: row,
    }
  }

  // 规则 4: 未匹配到
  return { userId: null, meterType: 'unknown' as MeterType, matchedRow: null }
}

/**
 * 批量匹配所有识别结果
 * @param recognitionResults - OCR 识别结果列表
 * @param excelRows - Excel 解析后的数据行
 * @returns 匹配结果记录列表
 */
export function matchAllResults(
  recognitionResults: MeterRecognitionResult[],
  excelRows: ExcelRow[]
): MatchRecord[] {
  console.log(
    '[匹配] 开始批量匹配，识别结果:',
    recognitionResults.length,
    '条，Excel数据:',
    excelRows.length,
    '行'
  )

  // 打印Excel数据供调试
  if (excelRows.length > 0) {
    console.log('[匹配] Excel列名映射:', Object.keys(excelRows[0]))
    console.log('[匹配] Excel第一行数据:', excelRows[0])
  }

  const records: MatchRecord[] = []
  // 用户编号 -> 匹配记录的映射（同一用户的多张照片合并）
  const userRecordMap = new Map<string, MatchRecord>()

  for (const result of recognitionResults) {
    const match = matchSingleResult(result, excelRows)

    if (!match.userId) {
      // 未匹配到的单独归类
      records.push({
        userId: '',
        userName: '',
        oldAssetCode: '',
        oldMeterReading: '',
        newAssetCode: '',
        newMeterUsage: '',
        newSealAsset: '',
        moduleAsset: result.moduleAssetCodes.join(', '),
        fileNames: [result.renamedName || result.originalName],
      })
      continue
    }

    // 合并同一用户的多张照片
    let existing = userRecordMap.get(match.userId)
    if (!existing) {
      existing = {
        userId: match.userId,
        userName: match.matchedRow?.userName || '',
        oldAssetCode: match.matchedRow?.oldAssetCode || '',
        oldMeterReading: match.matchedRow?.oldMeterReading || '',
        newAssetCode: match.matchedRow?.newAssetCode || '',
        newMeterUsage: match.matchedRow?.newMeterUsage || '',
        newSealAsset: match.matchedRow?.newSealAsset || '',
        moduleAsset: result.moduleAssetCodes.join(', '),
        fileNames: [],
      }
      userRecordMap.set(match.userId, existing)
    }

    const fileName = result.renamedName || result.originalName
    if (!existing.fileNames.includes(fileName)) {
      existing.fileNames.push(fileName)
    }
    // 合并该照片识别到的模块资产编号
    if (result.moduleAssetCodes.length > 0) {
      existing.moduleAsset = mergeModuleAsset(existing.moduleAsset, result.moduleAssetCodes)
    }
  }

  // 合并结果
  records.push(...userRecordMap.values())

  console.log(
    '[匹配] 匹配完成，共',
    records.length,
    '条记录，其中',
    records.filter(r => r.userId).length,
    '条已匹配',
    records.filter(r => !r.userId).length,
    '条未匹配'
  )

  return records
}
