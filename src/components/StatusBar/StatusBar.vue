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
      <span v-if="status === 'processing'" class="status-icon processing">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg>
      </span>
      <span v-else-if="status === 'success'" class="status-icon success">✅</span>
      <span v-else-if="status === 'error'" class="status-icon error">❌</span>
      <span v-else class="status-icon">💡</span>
      {{ statusText }}
    </p>
  </div>
</template>

<style scoped>
.status-bar {
  padding: 10px 14px;
  border-radius: var(--radius-md);
  background: var(--bg-light);
  margin-bottom: 14px;
  border: 1px solid var(--border-light);
}

.status-idle {
  background: var(--bg-light);
  border-left: 3px solid var(--text-tertiary);
}

.status-processing {
  background: var(--primary-light);
  border-left: 3px solid var(--primary-color);
}

.status-success {
  background: var(--success-light);
  border-left: 3px solid var(--success-color);
}

.status-error {
  background: var(--danger-light);
  border-left: 3px solid var(--danger-color);
}

.progress-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: var(--border-color);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--primary-color);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.status-processing .progress-fill {
  background: linear-gradient(90deg, var(--primary-color), #60a5fa);
}

.status-success .progress-fill {
  background: var(--success-color);
}

.progress-text {
  font-size: 12px;
  font-weight: 600;
  color: var(--primary-color);
  min-width: 36px;
  text-align: right;
  font-family: var(--font-mono);
}

.status-text {
  font-size: 13px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
  line-height: 1.5;
}

.status-icon.processing {
  animation: spin 1s linear infinite;
  display: inline-block;
  color: var(--primary-color);
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
