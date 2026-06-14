<script setup lang="ts">
/**
 * 状态栏组件
 * 显示当前处理进度和状态提示
 */

defineProps<{
  /** 进度值 0-100 */
  progress?: number
  /** 状态文字 */
  statusText?: string
  /** 是否显示进度条 */
  showProgress?: boolean
  /** 状态类型 */
  status?: 'idle' | 'processing' | 'success' | 'error'
}>()
</script>

<template>
  <div class="status-bar" :class="[`status-${status || 'idle'}`]">
    <div v-if="showProgress && progress !== undefined" class="progress-wrapper">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
      </div>
      <span class="progress-text">{{ progress }}%</span>
    </div>
    <p v-if="statusText" class="status-text">
      <span v-if="status === 'processing'" class="status-icon processing">⏳</span>
      <span v-else-if="status === 'success'" class="status-icon success">✅</span>
      <span v-else-if="status === 'error'" class="status-icon error">❌</span>
      <span v-else class="status-icon">💡</span>
      {{ statusText }}
    </p>
  </div>
</template>

<style scoped>
.status-bar {
  padding: 12px 16px;
  border-radius: 6px;
  background: var(--bg-light, #f5f5f5);
  margin-bottom: 16px;
}

.status-processing {
  background: #eff6ff;
  border-left: 3px solid var(--primary-color, #0070f3);
}

.status-success {
  background: #f0fdf4;
  border-left: 3px solid var(--success-color, #10b981);
}

.status-error {
  background: #fef2f2;
  border-left: 3px solid #dc2626;
}

.progress-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--primary-color, #0070f3);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 13px;
  font-weight: 600;
  color: var(--primary-color, #0070f3);
  min-width: 40px;
  text-align: right;
}

.status-text {
  font-size: 14px;
  color: var(--text-primary, #333);
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-icon.processing {
  animation: spin 1s linear infinite;
  display: inline-block;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
