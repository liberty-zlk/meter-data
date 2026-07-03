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
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.log-header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 8px 0;
}

.log-count {
  font-size: 12px;
  color: var(--text-tertiary);
}

.btn-clear-log {
  font-size: 12px;
  color: var(--text-tertiary);
  background: none;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 2px 8px;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn-clear-log:hover {
  color: var(--danger-color);
  border-color: var(--danger-color);
}

.log-content {
  max-height: 500px;
  overflow-y: auto;
}

.log-empty {
  text-align: center;
  padding: 32px 16px;
  color: var(--text-tertiary);
  font-size: 13px;
}

.log-entry {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 4px 0;
  font-size: 12px;
  line-height: 1.6;
}

.log-entry + .log-entry {
  border-top: 1px solid var(--border-light);
}

.log-time {
  color: var(--text-tertiary);
  font-family: var(--font-mono);
  white-space: nowrap;
  font-size: 11px;
  flex-shrink: 0;
}

.log-level {
  flex-shrink: 0;
}

.log-message {
  flex: 1;
  word-break: break-all;
  color: var(--text-secondary);
}

.log-error .log-message {
  color: var(--danger-color);
}

.log-success .log-message {
  color: var(--success-color);
}

.log-warn .log-message {
  color: var(--warning-color);
}
</style>
