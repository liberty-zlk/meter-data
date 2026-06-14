/**
 * Excel 解析逻辑 composable
 */
import { ref, computed } from 'vue'
import { parseExcel } from '../../services/excel.service'
import { useMeterStore } from '../../stores/meter.store'
import { useUiStore, AppStep } from '../../stores/ui.store'
import type { ExcelParseResult } from '../../types/excel.types'

export function useExcelParser() {
  const meterStore = useMeterStore()
  const uiStore = useUiStore()

  /** 是否正在解析 */
  const isParsing = ref(false)

  /** 解析结果预览行数 */
  const previewRowCount = computed(() => Math.min(meterStore.excelRows.length, 5))

  /** 表头列表 */
  const headers = computed(() => meterStore.excelResult?.headers || [])

  /**
   * 解析 Excel 文件
   */
  async function parse(file: File) {
    isParsing.value = true
    uiStore.setStep(AppStep.EXCEL)
    uiStore.addLog(`正在解析 Excel: ${file.name}`, 'info')

    try {
      const result: ExcelParseResult = await parseExcel(file)
      meterStore.setExcelResult(result)

      uiStore.addLog(
        `✅ Excel 解析完成：${result.rows.length} 行数据，表头: [${result.headers.join(', ')}]`,
        'success'
      )

      // 显示列映射
      const mappedColumns = Object.entries(result.columnMapping)
        .filter(([k, v]) => k !== v)
        .map(([k, v]) => `${k} → ${v}`)
      if (mappedColumns.length > 0) {
        uiStore.addLog(`列映射: ${mappedColumns.join(', ')}`, 'info')
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : '解析失败'
      uiStore.addLog(`❌ Excel 解析失败: ${errorMsg}`, 'error')
      uiStore.showMessage('error', `Excel 解析失败: ${errorMsg}`)
    } finally {
      isParsing.value = false
    }
  }

  return {
    isParsing,
    previewRowCount,
    headers,
    parse,
  }
}
