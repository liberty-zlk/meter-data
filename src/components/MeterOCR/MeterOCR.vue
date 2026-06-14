<script setup lang="ts">
/**
 * 电表 OCR 识别组件
 * 触发识别、显示进度、展示结果
 */
import { ref } from 'vue'
import { useOCR } from './useOCR'
import { useMeterStore } from '../../stores/meter.store'
import { useFileStore } from '../../stores/file.store'
import StatusBar from '../StatusBar/StatusBar.vue'

const { isRecognizing, currentStage, completedCount, totalFiles, overallProgress, startRecognition } = useOCR()
const meterStore = useMeterStore()
const fileStore = useFileStore()

/** 是否展开日志 */
const showLogs = ref(false)

/** 状态栏配置 */
function getStatusConfig() {
  if (isRecognizing.value) {
    return {
      progress: overallProgress.value,
      statusText: `正在识别 ${completedCount.value}/${totalFiles.value} — ${currentStage.value || '准备中...'}`,
      showProgress: true,
      status: 'processing' as const,
    }
  }
  if (meterStore.hasRecognition) {
    const successCount = meterStore.recognitionResults.filter(r => r.assetCodes.length > 0).length
    return {
      progress: 100,
      statusText: `识别完成：${successCount}/${meterStore.totalCount} 张照片成功识别到资产编号`,
      showProgress: true,
      status: successCount > 0 ? 'success' as const : 'error' as const,
    }
  }
  return {
    progress: 0,
    statusText: '上传图片后点击"开始识别"',
    showProgress: false,
    status: 'idle' as const,
  }
}
</script>

<template>
  <div class="meter-ocr">
    <StatusBar v-bind="getStatusConfig()" />

    <!-- 操作按钮 -->
    <div class="ocr-actions">
      <button
        class="btn btn-primary"
        :disabled="!fileStore.hasImages || isRecognizing"
        @click="startRecognition"
      >
        {{ isRecognizing ? '识别中...' : '🔍 开始识别' }}
      </button>
      <button
        v-if="meterStore.hasRecognition"
        class="btn btn-secondary"
        @click="showLogs = !showLogs"
      >
        {{ showLogs ? '📋 隐藏日志' : '📋 查看日志' }}
      </button>
      <span v-if="isRecognizing" class="ocr-hint">
        正在尝试多种条形码识别策略（预处理、多区域扫描、旋转识别等）
      </span>
    </div>

    <!-- 详细日志面板 -->
    <div v-if="showLogs && meterStore.hasRecognition" class="log-panel">
      <div class="log-header">
        <h4>识别日志</h4>
        <button class="btn-close" @click="showLogs = false">✕</button>
      </div>
      <div class="log-content">
        <div
          v-for="(result, index) in meterStore.recognitionResults"
          :key="index"
          class="log-file-section"
        >
          <div class="log-file-title">
            <span :class="{ success: result.assetCodes.length > 0, error: result.status === 'error' }">
              {{ result.originalName }}
            </span>
            <span v-if="result.assetCodes.length > 0" class="log-codes">
              {{ result.assetCodes.join(', ') }}
            </span>
          </div>
          <div class="log-file-logs">
            <div
              v-for="(log, logIdx) in result.logs"
              :key="logIdx"
              class="log-line"
              :class="{
                'log-success': log.includes('✅'),
                'log-error': log.includes('❌'),
                'log-warn': log.includes('⚠️')
              }"
            >
              {{ log }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 识别结果概览 -->
    <div v-if="meterStore.hasRecognition" class="ocr-results">
      <h4 class="results-title">识别结果概览</h4>
      <div class="results-grid">
        <div
          v-for="(result, index) in meterStore.recognitionResults"
          :key="index"
          class="result-item"
          :class="{ success: result.assetCodes.length > 0, error: result.status === 'error' }"
        >
          <span class="result-name" :title="result.originalName">{{ result.originalName }}</span>
          <div class="result-codes">
            <span v-if="result.assetCodes.length > 0" class="codes">
              <code v-for="code in result.assetCodes" :key="code">{{ code }}</code>
            </span>
            <span v-else-if="result.status === 'error'" class="no-code error">识别失败</span>
            <span v-else class="no-code">未识别</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.meter-ocr {
  width: 100%;
}

.ocr-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 8px 20px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--primary-color, #0070f3);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--primary-hover, #0060df);
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover {
  background: #4b5563;
}

.btn-close {
  background: transparent;
  color: #6b7280;
  padding: 4px 8px;
  font-size: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
}

.btn-close:hover {
  background: #f3f4f6;
  color: #374151;
}

.ocr-hint {
  font-size: 12px;
  color: var(--text-secondary, #999);
}

/* 日志面板 */
.log-panel {
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: #ffffff;
  overflow: hidden;
}

.log-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.log-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.log-content {
  max-height: 400px;
  overflow-y: auto;
  padding: 12px;
}

.log-file-section {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.log-file-section:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.log-file-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-weight: 600;
  font-size: 13px;
}

.log-file-title .success {
  color: #10b981;
}

.log-file-title .error {
  color: #dc2626;
}

.log-codes {
  background: #dbeafe;
  color: #1d4ed8;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-family: monospace;
}

.log-file-logs {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.log-line {
  font-size: 12px;
  padding: 4px 8px;
  background: #f9fafb;
  border-radius: 4px;
  font-family: monospace;
  word-break: break-all;
  line-height: 1.5;
}

.log-line.log-success {
  background: #ecfdf5;
  color: #059669;
}

.log-line.log-error {
  background: #fef2f2;
  color: #dc2626;
}

.log-line.log-warn {
  background: #fffbeb;
  color: #d97706;
}

/* 识别结果概览 */
.ocr-results {
  margin-top: 16px;
}

.results-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
}

.results-grid {
  display: grid;
  gap: 6px;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: var(--bg-light, #f9fafb);
  border-radius: 4px;
  font-size: 13px;
  border-left: 3px solid #e5e7eb;
}

.result-item.success {
  border-left-color: var(--success-color, #10b981);
}

.result-item.error {
  border-left-color: #dc2626;
}

.result-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 100px;
}

.result-codes {
  flex-shrink: 0;
}

.codes {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.codes code {
  background: #dbeafe;
  color: #1d4ed8;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 12px;
}

.no-code {
  color: var(--text-secondary, #999);
  font-size: 12px;
}

.no-code.error {
  color: #dc2626;
}

@media (max-width: 576px) {
  .ocr-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .btn {
    width: 100%;
    justify-content: center;
  }

  .ocr-hint {
    text-align: center;
  }

  .result-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .log-file-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
