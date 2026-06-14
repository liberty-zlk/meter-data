/**
 * 电表数据状态管理
 * 管理 OCR 识别结果、Excel 解析结果、匹配结果
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MeterRecognitionResult, MatchRecord } from '../types/meter.types'
import type { ExcelParseResult, ExcelRow } from '../types/excel.types'

export const useMeterStore = defineStore('meter', () => {
  /** OCR 识别结果列表 */
  const recognitionResults = ref<MeterRecognitionResult[]>([])

  /** Excel 解析结果 */
  const excelResult = ref<ExcelParseResult | null>(null)

  /** 最终匹配结果 */
  const matchRecords = ref<MatchRecord[]>([])

  /** 识别完成数量 */
  const recognizedCount = computed(() =>
    recognitionResults.value.filter(r => r.status === 'recognized' || r.status === 'matched').length
  )

  /** 总文件数 */
  const totalCount = computed(() => recognitionResults.value.length)

  /** 是否有识别结果 */
  const hasRecognition = computed(() => recognitionResults.value.length > 0)

  /** 是否有 Excel 数据 */
  const hasExcel = computed(() => excelResult.value !== null)

  /** 是否有匹配结果 */
  const hasMatch = computed(() => matchRecords.value.length > 0)

  /** Excel 行数据快捷访问 */
  const excelRows = computed<ExcelRow[]>(() => excelResult.value?.rows || [])

  /** 设置识别结果 */
  function setRecognitionResults(results: MeterRecognitionResult[]) {
    recognitionResults.value = results
  }

  /** 添加单条识别结果 */
  function addRecognitionResult(result: MeterRecognitionResult) {
    recognitionResults.value.push(result)
  }

  /** 更新某条识别结果 */
  function updateRecognitionResult(index: number, updates: Partial<MeterRecognitionResult>) {
    if (recognitionResults.value[index]) {
      recognitionResults.value[index] = { ...recognitionResults.value[index], ...updates }
    }
  }

  /** 设置 Excel 解析结果 */
  function setExcelResult(result: ExcelParseResult) {
    excelResult.value = result
  }

  /** 设置匹配结果 */
  function setMatchRecords(records: MatchRecord[]) {
    matchRecords.value = records
  }

  /** 清空所有数据 */
  function clearAll() {
    recognitionResults.value = []
    excelResult.value = null
    matchRecords.value = []
  }

  /** 清空识别结果 */
  function clearRecognition() {
    recognitionResults.value = []
  }

  /** 清空匹配结果 */
  function clearMatch() {
    matchRecords.value = []
  }

  return {
    recognitionResults,
    excelResult,
    matchRecords,
    recognizedCount,
    totalCount,
    hasRecognition,
    hasExcel,
    hasMatch,
    excelRows,
    setRecognitionResults,
    addRecognitionResult,
    updateRecognitionResult,
    setExcelResult,
    setMatchRecords,
    clearAll,
    clearRecognition,
    clearMatch,
  }
})
