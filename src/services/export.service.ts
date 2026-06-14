/**
 * 导出服务
 * 支持 ZIP 打包下载和 Excel 报表导出
 */
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import * as XLSX from 'xlsx'
import type { RenamedFile } from './rename.service'
import type { MatchRecord } from '../types/meter.types'
import { DOWNLOAD_ZIP_NAME, EXPORT_EXCEL_NAME } from '../constants/config'

/**
 * 将重命名后的文件打包为 ZIP 下载
 * @param renamedFiles - 重命名后的文件列表
 * @param zipName - ZIP 文件名，默认为 '电表分类结果.zip'
 */
export async function exportAsZip(
  renamedFiles: RenamedFile[],
  zipName: string = DOWNLOAD_ZIP_NAME
): Promise<void> {
  const zip = new JSZip()

  for (const item of renamedFiles) {
    const arrayBuffer = await item.file.arrayBuffer()
    zip.file(item.newName, arrayBuffer)
  }

  const blob = await zip.generateAsync({ type: 'blob' })
  saveAs(blob, zipName)
}

/**
 * 导出匹配结果为 Excel 报表
 * @param records - 匹配结果记录列表
 * @param fileName - Excel 文件名
 */
export function exportReport(
  records: MatchRecord[],
  fileName: string = EXPORT_EXCEL_NAME
): void {
  // 构建表格数据
  const headers = [
    '用户编号',
    '用户名称',
    '旧表资产编号',
    '旧表电量',
    '新表资产编号',
    '新表使用量',
    '新封印资产',
    '新/旧模块资产',
    '关联文件',
  ]

  const data = records.map(record => [
    record.userId,
    record.userName,
    record.oldAssetCode,
    record.oldMeterReading,
    record.newAssetCode,
    record.newMeterUsage,
    record.newSealAsset,
    record.newModuleAsset,
    record.fileNames.join(', '),
  ])

  // 创建工作簿
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([headers, ...data])

  // 设置列宽
  ws['!cols'] = headers.map(() => ({ wch: 18 }))

  XLSX.utils.book_append_sheet(wb, ws, '电表录入报表')
  XLSX.writeFile(wb, fileName)
}
