/**
 * 电表相关类型定义
 */

/** 电表类型枚举 */
export enum MeterType {
  NEW = 'new',           // 新表
  OLD = 'old',           // 旧表
  COMBINED = 'combined', // 新旧合表
  UNKNOWN = 'unknown',   // 未识别
}

/** 单张电表照片的识别结果 */
export interface MeterRecognitionResult {
  /** 原始文件 */
  file: File
  /** 原始文件名 */
  originalName: string
  /** 识别到的资产编号列表（一张照片可能有多个电表） */
  assetCodes: string[]
  /** 识别到的模块资产编号列表 */
  moduleAssetCodes: string[]
  /** 匹配到的用户编号 */
  userId: string | null
  /** 电表类型 */
  meterType: MeterType
  /** 重命名后的文件名 */
  renamedName: string
  /** 识别状态 */
  status: 'pending' | 'recognizing' | 'recognized' | 'matched' | 'error'
  /** 识别日志 */
  logs: string[]
}

/** 完整匹配结果（用于导出表格） */
export interface MatchRecord {
  /** 用户编号 */
  userId: string
  /** 用户名称 */
  userName: string
  /** 旧表资产编号 */
  oldAssetCode: string
  /** 旧表电量 */
  oldMeterReading: string
  /** 新表资产编号 */
  newAssetCode: string
  /** 新表使用量 */
  newMeterUsage: string
  /** 新封印资产 */
  newSealAsset: string
  /** 新/旧模块资产 */
  newModuleAsset: string
  /** 关联的文件名列表 */
  fileNames: string[]
}

/** OCR 识别进度 */
export interface OCRProgress {
  /** 当前处理文件索引 */
  currentIndex: number
  /** 总文件数 */
  total: number
  /** 当前文件识别进度 0-100 */
  imageProgress: number
  /** 当前识别阶段描述 */
  stage: string
}
