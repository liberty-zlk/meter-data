<script setup lang="ts">
/**
 * 匹配结果展示组件
 * 执行匹配逻辑并展示结果
 */
import { computed } from 'vue'
import { useMeterStore } from '../../stores/meter.store'
import { useUiStore, AppStep } from '../../stores/ui.store'
import { matchAllResults, matchSingleResult } from '../../services/matcher.service'
import { renameFiles } from '../../services/rename.service'
import MatchTable from './MatchTable.vue'
import StatusBar from '../StatusBar/StatusBar.vue'

const meterStore = useMeterStore()
const uiStore = useUiStore()

/** 是否可以执行匹配 */
const canMatch = computed(() => meterStore.hasRecognition && meterStore.hasExcel)

/** 匹配结果统计 */
const matchStats = computed(() => {
  const results = meterStore.recognitionResults
  return {
    total: results.length,
    matched: results.filter(r => r.userId !== null).length,
    newMeter: results.filter(r => r.meterType === 'new').length,
    oldMeter: results.filter(r => r.meterType === 'old').length,
    combined: results.filter(r => r.meterType === 'combined').length,
    unknown: results.filter(r => r.meterType === 'unknown').length,
  }
})

/** 执行匹配 */
function doMatch() {
  uiStore.setStep(AppStep.MATCH)
  uiStore.addLog('开始匹配电表照片与 Excel 数据...', 'info')

  // 先对每个识别结果进行单独匹配，更新 meterType 和 userId
  for (const result of meterStore.recognitionResults) {
    const match = matchSingleResult(result, meterStore.excelRows)
    result.meterType = match.meterType
    result.userId = match.userId
    if (match.userId) {
      result.status = 'matched'
      uiStore.addLog(
        `${result.originalName} → ${match.meterType === 'new' ? '新表' : match.meterType === 'old' ? '旧表' : '新旧合表'}，用户编号: ${match.userId}`,
        'success'
      )
    } else {
      uiStore.addLog(`${result.originalName} → 未匹配到`, 'warn')
    }
  }

  // 执行重命名
  const renamed = renameFiles(meterStore.recognitionResults)
  for (let i = 0; i < meterStore.recognitionResults.length; i++) {
    if (renamed[i]) {
      meterStore.recognitionResults[i].renamedName = renamed[i].newName
      meterStore.recognitionResults[i].meterType = renamed[i].meterType
    }
  }

  // 生成匹配记录
  const records = matchAllResults(meterStore.recognitionResults, meterStore.excelRows)
  meterStore.setMatchRecords(records)

  const matched = meterStore.recognitionResults.filter(r => r.userId !== null).length
  const total = meterStore.recognitionResults.length
  uiStore.addLog(
    `匹配完成：${matched}/${total} 已匹配`,
    matched === total ? 'success' : 'warn'
  )
}

/** 状态栏配置 */
function getStatusConfig() {
  if (meterStore.hasMatch) {
    const s = matchStats.value
    return {
      statusText: `匹配完成：${s.matched}/${s.total} 已匹配（新表 ${s.newMeter}，旧表 ${s.oldMeter}，合表 ${s.combined}，未识别 ${s.unknown}）`,
      showProgress: false,
      status: 'success' as const,
    }
  }
  if (canMatch.value) {
    return {
      statusText: '图片和 Excel 已就绪，点击"执行匹配"开始配对',
      showProgress: false,
      status: 'idle' as const,
    }
  }
  const missing: string[] = []
  if (!meterStore.hasRecognition) missing.push('图片识别')
  if (!meterStore.hasExcel) missing.push('Excel 表格')
  return {
    statusText: `请先完成${missing.join('和')}`,
    showProgress: false,
    status: 'idle' as const,
  }
}
</script>

<template>
  <div class="match-result">
    <StatusBar v-bind="getStatusConfig()" />

    <!-- 操作按钮 -->
    <div class="match-actions">
      <button
        class="btn btn-primary"
        :disabled="!canMatch || meterStore.hasMatch"
        @click="doMatch"
      >
        执行匹配
      </button>
      <button
        v-if="meterStore.hasMatch"
        class="btn btn-outline"
        @click="meterStore.clearMatch()"
      >
        重新匹配
      </button>
    </div>

    <!-- 匹配结果表格 -->
    <div v-if="meterStore.hasMatch" class="match-table-section">
      <h4 class="section-title">匹配结果（{{ meterStore.recognitionResults.length }} 条）</h4>
      <MatchTable :results="meterStore.recognitionResults" />
    </div>
  </div>
</template>

<style scoped>
.match-result {
  width: 100%;
}

.match-actions {
  display: flex;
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

.btn-outline {
  background: var(--bg-white);
  color: var(--primary-color);
  border: 1px solid var(--primary-color);
}

.btn-outline:hover {
  background: var(--primary-light);
}

.match-table-section {
  margin-top: 16px;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 10px;
  color: var(--text-secondary);
}
</style>
