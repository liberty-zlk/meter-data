<script setup lang="ts">
/**
 * 识别日志面板组件
 * 实时展示 OCR 识别的进度和日志
 */
import { computed } from 'vue'
import { useUiStore } from '../../stores/ui.store'

const uiStore = useUiStore()

const reversedLogs = computed(() => [...uiStore.logs].reverse())
</script>

<template>
  <div class="log-panel">
    <div class="log-header">
      <h4>📋 识别日志</h4>
      <span class="log-count">{{ uiStore.logCount }} 条</span>
      <button v-if="uiStore.logCount > 0" class="btn-clear-log" @click="uiStore.clearLogs()">
        清空
      </button>
    </div>

    <div class="log-content">
      <div v-if="uiStore.logCount === 0" class="log-empty">
        暂无日志，请先开始识别
      </div>

      <div
        v-for="(log, index) in reversedLogs"
        :key="index"
        class="log-entry"
        :class="`log-${log.level}`"
      >
        <span class="log-time">{{
          log.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        }}</span>
        <span class="log-level">
          {{ log.level === 'error' ? '❌' : log.level === 'warn' ? '⚠️' : log.level === 'success' ? '✅' : 'ℹ️' }}
        </span>
        <span class="log-message">{{ log.message }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.log-panel {
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 8px;
  overflow: hidden;
  background: white;
}

.log-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: var(--bg-light, #f9fafb);
  border-bottom: 1px solid var(--border-color, #e5e7eb);
}

.log-header h4 {
  font-size: 14px;
  font-weight: 600;
  margin: 0;
  flex: 1;
}

.log-count {
  font-size: 12px;
  color: var(--text-secondary, #999);
}

.btn-clear-log {
  font-size: 12px;
  color: #666;
  background: none;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 2px 8px;
  cursor: pointer;
}

.btn-clear-log:hover {
  color: #dc2626;
  border-color: #dc2626;
}

.log-content {
  max-height: 300px;
  overflow-y: auto;
  padding: 8px 0;
}

.log-empty {
  text-align: center;
  padding: 24px;
  color: var(--text-secondary, #999);
  font-size: 13px;
}

.log-entry {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 4px 16px;
  font-size: 13px;
  line-height: 1.5;
}

.log-entry:hover {
  background: var(--bg-light, #f9fafb);
}

.log-time {
  color: var(--text-secondary, #999);
  font-family: monospace;
  white-space: nowrap;
  font-size: 12px;
}

.log-level {
  flex-shrink: 0;
}

.log-message {
  flex: 1;
  word-break: break-all;
}

.log-error .log-message {
  color: #dc2626;
}

.log-success .log-message {
  color: #059669;
}

.log-warn .log-message {
  color: #d97706;
}
</style>
