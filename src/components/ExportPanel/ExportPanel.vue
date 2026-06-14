<script setup lang="ts">
/**
 * 导出操作组件
 * 打包下载和清空重置
 */
import { ref } from 'vue'
import { useMeterStore } from '../../stores/meter.store'
import { useFileStore } from '../../stores/file.store'
import { useUiStore, AppStep } from '../../stores/ui.store'
import { renameFiles } from '../../services/rename.service'
import { exportAsZip, exportReport } from '../../services/export.service'

const meterStore = useMeterStore()
const fileStore = useFileStore()
const uiStore = useUiStore()

/** 是否正在导出 */
const isExporting = ref(false)

/** 打包下载 */
async function downloadZip() {
  if (!meterStore.hasMatch) {
    uiStore.showMessage('warning', '请先完成匹配')
    return
  }

  isExporting.value = true
  uiStore.setStep(AppStep.EXPORT)
  uiStore.addLog('正在生成 ZIP 压缩包...', 'info')

  try {
    const renamedFiles = renameFiles(meterStore.recognitionResults)
    await exportAsZip(renamedFiles)
    uiStore.addLog('✅ ZIP 下载完成', 'success')
    uiStore.showMessage('success', '文件打包下载完成')
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : '导出失败'
    uiStore.addLog(`❌ 导出失败: ${errorMsg}`, 'error')
    uiStore.showMessage('error', `导出失败: ${errorMsg}`)
  } finally {
    isExporting.value = false
  }
}

/** 导出报表 */
function downloadReport() {
  if (!meterStore.hasMatch) {
    uiStore.showMessage('warning', '请先完成匹配')
    return
  }

  try {
    exportReport(meterStore.matchRecords)
    uiStore.addLog('✅ Excel 报表导出完成', 'success')
    uiStore.showMessage('success', '报表导出完成')
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : '导出失败'
    uiStore.addLog(`❌ 报表导出失败: ${errorMsg}`, 'error')
  }
}

/** 清空重置 */
function resetAll() {
  meterStore.clearAll()
  fileStore.clearAll()
  uiStore.clearLogs()
  uiStore.setStep(AppStep.UPLOAD)
  uiStore.addLog('已清空所有数据，重新开始', 'info')
}
</script>

<template>
  <div class="export-panel">
    <div class="export-actions">
      <button
        class="btn btn-success"
        :disabled="!meterStore.hasMatch || isExporting"
        @click="downloadZip"
      >
        {{ isExporting ? '打包中...' : '📦 打包下载照片' }}
      </button>

      <button
        class="btn btn-secondary"
        :disabled="!meterStore.hasMatch"
        @click="downloadReport"
      >
        📊 导出报表
      </button>

      <button class="btn btn-danger" @click="resetAll">
        🗑️ 清空重置
      </button>
    </div>

    <p class="export-hint" v-if="meterStore.hasMatch">
      💡 打包下载会将所有识别到的照片按"用户编号-类型"格式重命名后压缩为 ZIP 文件
    </p>
  </div>
</template>

<style scoped>
.export-panel {
  width: 100%;
}

.export-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 10px 24px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
  font-weight: 500;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-success {
  background: var(--success-color, #10b981);
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: var(--success-hover, #059669);
}

.btn-secondary {
  background: var(--primary-color, #0070f3);
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: var(--primary-hover, #0060df);
}

.btn-danger {
  background: white;
  color: #dc2626;
  border: 1px solid #dc2626;
}

.btn-danger:hover {
  background: #fef2f2;
}

.export-hint {
  margin-top: 12px;
  font-size: 12px;
  color: var(--text-secondary, #999);
}

@media (max-width: 576px) {
  .export-actions {
    flex-direction: column;
  }

  .btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
