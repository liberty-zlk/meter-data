/**
 * UI 状态管理
 * 管理加载状态、操作日志、当前步骤等全局 UI 状态
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LogEntry } from '../types/common.types'

/** 操作步骤枚举 */
export enum AppStep {
  UPLOAD = 'upload',
  OCR = 'ocr',
  EXCEL = 'excel',
  MATCH = 'match',
  EXPORT = 'export',
}

export const useUiStore = defineStore('ui', () => {
  /** 是否正在加载 */
  const loading = ref(false)

  /** 加载提示文字 */
  const loadingText = ref('')

  /** 当前操作步骤 */
  const currentStep = ref<AppStep>(AppStep.UPLOAD)

  /** 操作日志列表 */
  const logs = ref<LogEntry[]>([])

  /** 全局提示消息 */
  const message = ref<{ type: 'success' | 'error' | 'warning' | 'info'; text: string } | null>(null)

  /** 日志数量 */
  const logCount = computed(() => logs.value.length)

  /** 添加日志 */
  function addLog(msg: string, level: LogEntry['level'] = 'info') {
    logs.value.push({ timestamp: new Date(), level, message: msg })
  }

  /** 清空日志 */
  function clearLogs() {
    logs.value = []
  }

  /** 设置加载状态 */
  function setLoading(isLoading: boolean, text = '') {
    loading.value = isLoading
    loadingText.value = text
  }

  /** 显示提示消息 */
  function showMessage(type: 'success' | 'error' | 'warning' | 'info', text: string) {
    message.value = { type, text }
    // 3 秒后自动清除
    setTimeout(() => {
      message.value = null
    }, 3000)
  }

  /** 设置当前步骤 */
  function setStep(step: AppStep) {
    currentStep.value = step
  }

  return {
    loading,
    loadingText,
    currentStep,
    logs,
    message,
    logCount,
    addLog,
    clearLogs,
    setLoading,
    showMessage,
    setStep,
  }
})
