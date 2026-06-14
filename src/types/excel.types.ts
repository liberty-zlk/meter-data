/**
 * Excel 相关类型定义
 */

/** Excel 表格中的一行数据 */
export interface ExcelRow {
  /** 用户编号 */
  userId: string
  /** 用户名称 */
  userName: string
  /** 旧电表资产编号 */
  oldAssetCode: string
  /** 旧表电量 */
  oldMeterReading?: string
  /** 新电表资产编号/信息 */
  newAssetCode?: string
  /** 新表使用量 */
  newMeterUsage?: string
  /** 新封印资产 */
  newSealAsset?: string
  /** 新/旧模块资产 */
  newModuleAsset?: string
  /** 原始行数据（保留所有列） */
  [key: string]: string | undefined
}

/** Excel 解析结果 */
export interface ExcelParseResult {
  /** 解析到的行数据 */
  rows: ExcelRow[]
  /** 列名映射（原始列名 -> 标准列名） */
  columnMapping: Record<string, string>
  /** 原始表头 */
  headers: string[]
  /** 原始数据 */
  rawWorkbook: unknown
}
