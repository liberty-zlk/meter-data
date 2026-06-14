<script setup lang="ts">
/**
 * 结果查看页
 * 展示匹配结果的详细信息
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
      <h2>📊 匹配结果详情</h2>
      <button class="btn btn-back" @click="router.push('/')">← 返回首页</button>
    </div>

    <div v-if="meterStore.hasMatch" class="result-content">
      <div class="stats-row">
        <div class="stat-card">
          <span class="stat-value">{{ meterStore.recognitionResults.length }}</span>
          <span class="stat-label">总文件数</span>
        </div>
        <div class="stat-card success">
          <span class="stat-value">{{ meterStore.recognitionResults.filter(r => r.userId).length }}</span>
          <span class="stat-label">已匹配</span>
        </div>
        <div class="stat-card warning">
          <span class="stat-value">{{ meterStore.recognitionResults.filter(r => !r.userId).length }}</span>
          <span class="stat-label">未匹配</span>
        </div>
        <div class="stat-card info">
          <span class="stat-value">{{ meterStore.matchRecords.length }}</span>
          <span class="stat-label">用户数</span>
        </div>
      </div>

      <MatchTable :results="meterStore.recognitionResults" />
    </div>

    <div v-else class="empty-state">
      <p>暂无匹配结果</p>
      <button class="btn btn-primary" @click="router.push('/')">返回首页</button>
    </div>
  </div>
</template>

<style scoped>
.result-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px;
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.result-header h2 {
  font-size: 20px;
  margin: 0;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  border: none;
}

.btn-back {
  background: white;
  border: 1px solid #ddd;
  color: #333;
}

.btn-back:hover {
  background: #f5f5f5;
}

.btn-primary {
  background: var(--primary-color, #0070f3);
  color: white;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  padding: 16px;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  border-top: 3px solid #e5e7eb;
}

.stat-card.success { border-top-color: #10b981; }
.stat-card.warning { border-top-color: #f59e0b; }
.stat-card.info { border-top-color: #0070f3; }

.stat-value {
  display: block;
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary, #333);
}

.stat-label {
  font-size: 13px;
  color: var(--text-secondary, #999);
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-secondary, #999);
}

.empty-state .btn {
  margin-top: 16px;
}

@media (max-width: 576px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
