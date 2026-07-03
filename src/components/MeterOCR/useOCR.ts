/**
 * OCR 识别逻辑 composable
 * 封装 OCR 识别流程，包括单张和批量识别
 */
import { ref, computed } from 'vue'
import { recognizeMeterFromImage } from '../../services/ocr.service'
import { useMeterStore } from '../../stores/meter.store'
import { useUiStore, AppStep } from '../../stores/ui.store'
import { useFileStore } from '../../stores/file.store'
import { MeterType } from '../../types/meter.types'
import type { MeterRecognitionResult } from '../../types/meter.types'

export function useOCR() {
  const meterStore = useMeterStore()
  const uiStore = useUiStore()
  const fileStore = useFileStore()

  /** 是否正在识别 */
  const isRecognizing = ref(false)

  /** 当前识别进度 0-100 */
  const currentProgress = ref(0)

  /** 当前识别阶段 */
  const currentStage = ref('')

  /** 已完成的文件数 */
  const completedCount = ref(0)

  /** 总文件数 */
  const totalFiles = computed(() => fileStore.imageFiles.length)

  /** 整体进度百分比 */
  const overallProgress = computed(() => {
    if (totalFiles.value === 0) return 0
    return Math.round((completedCount.value / totalFiles.value) * 100)
  })

  /**
   * 开始批量识别所有上传的图片
   */
  async function startRecognition() {
    const images = fileStore.imageFiles
    if (images.length === 0) {
      uiStore.showMessage('warning', '请先上传电表照片')
      return
    }

    isRecognizing.value = true
    currentProgress.value = 0
    completedCount.value = 0
    uiStore.setStep(AppStep.OCR)
    uiStore.addLog(`开始识别 ${images.length} 张电表照片...`, 'info')

    const results: MeterRecognitionResult[] = []

    try {
      for (let i = 0; i < images.length; i++) {
        const uploadFile = images[i]
        const file = uploadFile.file

        uiStore.addLog(`[${i + 1}/${images.length}] 正在识别: ${file.name}`, 'info')
        fileStore.updateImageStatus(i, 'processing')

        try {
          const { assetCodes, moduleAssetCodes, rawText, valid, message } =
            await recognizeMeterFromImage(file, (progress, stage) => {
              currentProgress.value = progress
              currentStage.value = stage
            })

          const result: MeterRecognitionResult = {
            file,
            originalName: file.name,
            assetCodes,
            moduleAssetCodes,
            userId: null,
            meterType: MeterType.UNKNOWN,
            renamedName: '',
            status: valid ? 'recognized' : 'error',
            logs: [rawText],
          }

          if (valid && assetCodes.length > 0) {
            const moduleInfo =
              moduleAssetCodes.length > 0 ? `，模块编号 [${moduleAssetCodes.join(', ')}]` : ''
            uiStore.addLog(
              `  ✅ ${file.name}: 识别成功 [${assetCodes.join(', ')}]${moduleInfo}`,
              'success'
            )
          } else if (moduleAssetCodes.length > 0) {
            uiStore.addLog(
              `  ℹ️ ${file.name}: 发现模块资产编号 [${moduleAssetCodes.join(', ')}]`,
              'info'
            )
          } else {
            uiStore.addLog(`  ⚠️ ${file.name}: ${message}`, 'warn')
          }

          results.push(result)
          fileStore.updateImageStatus(i, 'done')
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : '未知错误'
          uiStore.addLog(`  ❌ ${file.name}: 识别失败 - ${errorMsg}`, 'error')

          results.push({
            file,
            originalName: file.name,
            assetCodes: [],
            moduleAssetCodes: [],
            userId: null,
            meterType: MeterType.UNKNOWN,
            renamedName: '',
            status: 'error',
            logs: [errorMsg],
          })

          fileStore.updateImageStatus(i, 'error')
        }

        completedCount.value = i + 1
      }

      meterStore.setRecognitionResults(results)
      uiStore.addLog(
        `识别完成！共 ${results.length} 张，其中 ${results.filter(r => r.assetCodes.length > 0).length} 张成功识别`,
        'success'
      )
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : '未知错误'
      uiStore.addLog(`批量识别出错: ${errorMsg}`, 'error')
    } finally {
      isRecognizing.value = false
      currentProgress.value = 0
      currentStage.value = ''
    }
  }

  return {
    isRecognizing,
    currentProgress,
    currentStage,
    completedCount,
    totalFiles,
    overallProgress,
    startRecognition,
  }
}
