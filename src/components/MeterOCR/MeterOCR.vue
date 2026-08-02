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

const {
  isRecognizing,
  currentStage,
  completedCount,
  totalFiles,
  overallProgress,
  startRecognition,
} = useOCR()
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
      status: successCount > 0 ? ('success' as const) : ('error' as const),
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
        {{ isRecognizing ? '识别中...' : '开始识别' }}
      </button>
      <button
        v-if="meterStore.hasRecognition"
        class="btn btn-secondary"
        @click="showLogs = !showLogs"
      >
        {{ showLogs ? '隐藏日志' : '查看日志' }}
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
            <span
              :class="{ success: result.assetCodes.length > 0, error: result.status === 'error' }"
            >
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
                'log-warn': log.includes('⚠️'),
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
            <template v-if="result.assetCodes.length > 0">
              <code
                v-for="code in result.assetCodes"
                :key="code"
                class="asset-code"
                :title="code"
                >{{ code }}</code
              >
            </template>
            <span v-else-if="result.status === 'error'" class="no-code error">识别失败</span>
            <span v-else class="no-code">未识别</span>
          </div>
          <!-- 模块资产编号（存在时显示） -->
          <div v-if="result.moduleAssetCodes.length > 0" class="result-module">
            <span class="module-label">模块</span>
            <code
              v-for="code in result.moduleAssetCodes"
              :key="code"
              class="module-code"
              :title="code"
              >{{ code }}</code
            >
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
  gap: 10px;
  margin-bottom: 16px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all var(--transition-fast);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--primary-color);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--primary-hover);
}

.btn-secondary {
  background: var(--bg-light);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.btn-close {
  background: transparent;
  color: var(--text-tertiary);
  padding: 4px 8px;
  font-size: 14px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn-close:hover {
  background: var(--bg-light);
  color: var(--text-primary);
}

.ocr-hint {
  font-size: 12px;
  color: var(--text-tertiary);
}

/* 日志面板 */
.log-panel {
  margin-bottom: 16px;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  background: var(--bg-white);
  overflow: hidden;
}

.log-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: var(--bg-light);
  border-bottom: 1px solid var(--border-light);
}

.log-header h4 {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}

.log-content {
  max-height: 400px;
  overflow-y: auto;
  padding: 12px;
}

.log-file-section {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-light);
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
  margin-bottom: 6px;
  font-weight: 600;
  font-size: 13px;
}

.log-file-title .success {
  color: var(--success-color);
}

.log-file-title .error {
  color: var(--danger-color);
}

.log-codes {
  background: var(--primary-light);
  color: var(--primary-color);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-family: var(--font-mono);
}

.log-file-logs {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.log-line {
  font-size: 12px;
  padding: 3px 8px;
  background: var(--bg-light);
  border-radius: var(--radius-sm);
  font-family: var(--font-mono);
  word-break: break-all;
  line-height: 1.5;
}

.log-line.log-success {
  background: var(--success-light);
  color: var(--success-color);
}

.log-line.log-error {
  background: var(--danger-light);
  color: var(--danger-color);
}

.log-line.log-warn {
  background: var(--warning-light);
  color: var(--warning-color);
}

/* 识别结果概览 */
.ocr-results {
  margin-top: 16px;
}

.results-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-secondary);
}

.results-grid {
  display: grid;
  gap: 4px;
}

.result-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 7px 12px;
  background: var(--bg-light);
  border-radius: var(--radius-sm);
  font-size: 13px;
  border-left: 3px solid var(--border-color);
}

.result-item.success {
  border-left-color: var(--success-color);
}

.result-item.error {
  border-left-color: var(--danger-color);
}

.result-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-primary);
  font-weight: 500;
}

.result-codes {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.asset-code {
  background: var(--primary-light);
  color: var(--primary-color);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-family: var(--font-mono);
  word-break: break-all;
  line-height: 1.4;
}

/* 模块资产编号 */
.result-module {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}

.module-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--success-color);
  background: var(--success-light);
  padding: 1px 6px;
  border-radius: var(--radius-sm);
  line-height: 1.5;
}

.module-code {
  background: var(--success-light);
  color: var(--success-color);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-family: var(--font-mono);
  word-break: break-all;
  line-height: 1.4;
}

.no-code {
  color: var(--text-tertiary);
  font-size: 12px;
}

.no-code.error {
  color: var(--danger-color);
}
</style>
