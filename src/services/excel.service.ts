/**
 * Excel 解析服务
 * 封装 SheetJS (xlsx)，解析 .xlsx / .xls / .csv 文件
 */
import * as XLSX from 'xlsx'
import type { ExcelParseResult, ExcelRow } from '../types/excel.types'
import { fileToArrayBuffer } from '../utils/file'

/**
 * 列名映射（模糊匹配常见列名变体）
 * 
 * 关键映射规则：
 * - "资产编号" → 旧表资产编号（电表照片上的编号对应的是旧表）
 * - "更换后资产号" → 新表资产编号（更换后的新表编号）
 */
const COLUMN_ALIASES: Record<string, string> = {
  // 用户编号
  '用户编号': 'userId',
  '用户资产编号': 'userId',
  '用户号': 'userId',
  '户号': 'userId',
  // 用户名称
  '用户名称': 'userName',
  '用户名': 'userName',
  '户名': 'userName',
  // 旧表资产编号（电表照片上的资产编号 = 旧表）
  '资产编号': 'oldAssetCode',
  '资产编码': 'oldAssetCode',  // Excel列名兼容：部分表格使用"资产编码"
  '旧表资产': 'oldAssetCode',
  '旧资产编号': 'oldAssetCode',
  '旧电表资产': 'oldAssetCode',
  '旧电表资产编号': 'oldAssetCode',
  '电表资产编码': 'oldAssetCode',  // Excel列名兼容
  '电表资产编号': 'oldAssetCode',
  // 新表资产编号（更换后的资产号 = 新表）
  '更换后资产号': 'newAssetCode',
  '更换后资产编码': 'newAssetCode',  // Excel列名兼容
  '更换后编号': 'newAssetCode',
  '新表资产': 'newAssetCode',
  '新资产编号': 'newAssetCode',
  '新电表资产': 'newAssetCode',
  '新电表资产编号': 'newAssetCode',
  '新表资产编码': 'newAssetCode',  // Excel列名兼容
  // 旧表电量
  '旧表电量': 'oldMeterReading',
  '旧表读数': 'oldMeterReading',
  // 新表使用量
  '新表使用量': 'newMeterUsage',
  '新表读数': 'newMeterUsage',
  // 新封印资产
  '新封印资产': 'newSealAsset',
  '封印资产': 'newSealAsset',
  // 模块资产（兼容多种列名，统一映射到 moduleAsset）
  '新模块资产': 'moduleAsset',
  '旧模块资产': 'moduleAsset',
  '模块资产': 'moduleAsset',
}

/**
 * 标准化列名（将原始列名映射为标准列名）
 */
function normalizeColumn(header: string): string {
  const trimmed = header.trim()
  return COLUMN_ALIASES[trimmed] || trimmed
}

/**
 * 解析 Excel 文件
 * @param file - Excel 文件对象 (.xlsx / .xls / .csv)
 */
export async function parseExcel(file: File): Promise<ExcelParseResult> {
  const buffer = await fileToArrayBuffer(file)
  const workbook = XLSX.read(buffer, { type: 'array' })

  // 取第一个工作表
  const sheetName = workbook.SheetNames[0]
  const sheet = workbook.Sheets[sheetName]
  const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })
  const jsonData = rawData as unknown as string[][]

  if (jsonData.length === 0) {
    throw new Error('Excel 文件为空')
  }

  // 第一行为表头
  const headers = jsonData[0].map(h => String(h).trim())
  const columnMapping: Record<string, string> = {}
  headers.forEach(h => {
    columnMapping[h] = normalizeColumn(h)
  })

  // 解析数据行
  const rows: ExcelRow[] = jsonData.slice(1).map(row => {
    const obj: Record<string, string> = {}
    headers.forEach((header, idx) => {
      const key = columnMapping[header]
      if (key) {
        obj[key] = String(row[idx] || '')
      }
      // 保留原始数据
      obj[header] = String(row[idx] || '')
    })
    return obj as ExcelRow
  }).filter(row => Object.values(row).some(v => v !== undefined && v !== ''))

  return { rows, columnMapping, headers, rawWorkbook: workbook }
}

/**
 * 从解析结果中提取所有新表资产编号集合
 */
export function getNewAssetCodes(rows: ExcelRow[]): Set<string> {
  return new Set(rows.map(r => r.newAssetCode).filter(Boolean) as string[])
}

/**
 * 从解析结果中提取所有旧表资产编号集合
 */
export function getOldAssetCodes(rows: ExcelRow[]): Set<string> {
  return new Set(rows.map(r => r.oldAssetCode).filter(Boolean) as string[])
}

/**
 * 根据资产编号查找对应的用户编号
 */
export function findUserIdByAssetCode(rows: ExcelRow[], code: string): string | null {
  for (const row of rows) {
    if (row.newAssetCode === code || row.oldAssetCode === code) {
      return row.userId || null
    }
  }
  return null
}
