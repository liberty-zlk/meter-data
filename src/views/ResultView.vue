<script setup lang="ts">
/**
 * 结果查看页
 * 展示匹配结果的详细信息 — 桌面端优先
 */
import { useRouter } from 'vue-router'
import { useMeterStore } from '../stores/meter.store'
import MatchTable from '../components/MatchResult/MatchTable.vue'

const router = useRouter()
const meterStore = useMeterStore()
</script>

<template>
  <div class="result-view">
    <div class="result-header">
      <div class="result-title-group">
        <h2>匹配结果详情</h2>
        <p class="result-subtitle" v-if="meterStore.hasMatch">
          共 {{ meterStore.recognitionResults.length }} 个文件，{{ meterStore.recognitionResults.filter(r => r.userId).length }} 个已匹配
        </p>
      </div>
      <button class="btn btn-back" @click="router.push('/')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        返回首页
      </button>
    </div>

    <div v-if="meterStore.hasMatch" class="result-content">
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-icon total-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ meterStore.recognitionResults.length }}</span>
            <span class="stat-label">总文件数</span>
          </div>
        </div>
        <div class="stat-card success">
          <div class="stat-icon success-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ meterStore.recognitionResults.filter(r => r.userId).length }}</span>
            <span class="stat-label">已匹配</span>
          </div>
        </div>
        <div class="stat-card warning">
          <div class="stat-icon warning-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01"/></svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ meterStore.recognitionResults.filter(r => !r.userId).length }}</span>
            <span class="stat-label">未匹配</span>
          </div>
        </div>
        <div class="stat-card info">
          <div class="stat-icon info-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ meterStore.matchRecords.length }}</span>
            <span class="stat-label">用户数</span>
          </div>
        </div>
      </div>

      <div class="table-card">
        <MatchTable :results="meterStore.recognitionResults" />
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      </div>
      <h3>暂无匹配结果</h3>
      <p>请先在首页完成照片上传和识别操作</p>
      <button class="btn btn-primary" @click="router.push('/')">返回首页</button>
    </div>
  </div>
</template>

<style scoped>
.result-view {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 32px;
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.result-title-group h2 {
  font-size: 22px;
  font-weight: 700;
  margin: 0;
  color: var(--text-primary);
}

.result-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 18px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all var(--transition-fast);
}

.btn-back {
  background: var(--bg-white);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
}

.btn-back:hover {
  background: var(--bg-light);
  color: var(--text-primary);
  border-color: var(--text-tertiary);
}

.btn-primary {
  background: var(--primary-color);
  color: white;
  padding: 10px 24px;
}

.btn-primary:hover {
  background: var(--primary-hover);
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: var(--bg-white);
  padding: 20px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
  transition: all var(--transition-normal);
}

.stat-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-lg);
  flex-shrink: 0;
}

.total-icon {
  background: #f1f5f9;
  color: #475569;
}

.success-icon {
  background: #ecfdf5;
  color: #059669;
}

.warning-icon {
  background: #fffbeb;
  color: #d97706;
}

.info-icon {
  background: #eff6ff;
  color: #2563eb;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: var(--text-tertiary);
  margin-top: 2px;
}

.table-card {
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
  overflow: hidden;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  background: var(--bg-white);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
}

.empty-icon {
  color: var(--text-disabled);
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.empty-state p {
  color: var(--text-secondary);
  font-size: 14px;
  margin-bottom: 24px;
}
</style>
