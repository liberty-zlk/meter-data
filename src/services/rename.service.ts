/**
 * 文件重命名服务
 * 按规则将识别到的电表照片重命名
 */
import type { MeterRecognitionResult } from '../types/meter.types'
import { MeterType } from '../types/meter.types'
import { FILE_NAME_TEMPLATES } from '../constants/app'
import { getFileExt } from '../utils/string'

/** 重命名结果 */
export interface RenamedFile {
  /** 原始文件对象 */
  file: File
  /** 原始文件名 */
  originalName: string
  /** 重命名后的文件名 */
  newName: string
  /** 电表类型 */
  meterType: MeterType
  /** 用户编号 */
  userId: string | null
}

/**
 * 根据电表类型生成新文件名
 */
function generateNewName(userId: string, meterType: MeterType, originalName: string): string {
  const ext = getFileExt(originalName)
  let baseName: string

  switch (meterType) {
    case MeterType.NEW:
      baseName = FILE_NAME_TEMPLATES.NEW_METER(userId)
      break
    case MeterType.OLD:
      baseName = FILE_NAME_TEMPLATES.OLD_METER(userId)
      break
    case MeterType.COMBINED:
      baseName = FILE_NAME_TEMPLATES.COMBINED_METER(userId)
      break
    default:
      baseName = FILE_NAME_TEMPLATES.UNKNOWN(userId || '未知')
  }

  return `${baseName}${ext}`
}

/**
 * 批量重命名识别结果
 * @param results - 识别结果列表
 * @returns 重命名后的文件列表
 */
export function renameFiles(results: MeterRecognitionResult[]): RenamedFile[] {
  return results.map(result => {
    const userId = result.userId || ''
    const newName = userId
      ? generateNewName(userId, result.meterType, result.originalName)
      : result.originalName

    return {
      file: result.file,
      originalName: result.originalName,
      newName,
      meterType: result.meterType,
      userId: result.userId,
    }
  })
}
