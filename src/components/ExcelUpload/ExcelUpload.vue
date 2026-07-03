<script setup lang="ts">
/**
 * Excel 上传与解析组件
 */
import { useExcelParser } from './useExcelParser'
import { useMeterStore } from '../../stores/meter.store'

const { isParsing, headers } = useExcelParser()
const meterStore = useMeterStore()

function getStatusConfig() {
  if (isParsing.value) {
    return {
      statusText: '正在解析 Excel 文件...',
      showProgress: false,
      status: 'processing' as const,
    }
  }
  if (meterStore.hasExcel) {
    return {
      statusText: `Excel 已解析：${meterStore.excelRows.length} 行数据`,
      showProgress: false,
      status: 'success' as const,
    }
  }
  return {
    statusText: '请上传包含电表资产编号的 Excel 表格',
    showProgress: false,
    status: 'idle' as const,
  }
}

/** 获取预览数据 */
function getPreviewRows() {
  return meterStore.excelRows.slice(0, 5)
}
</script>

<template>
  <div class="excel-upload">
    <StatusBar v-bind="getStatusConfig()" />

    <!-- Excel 数据预览 -->
    <div v-if="meterStore.hasExcel" class="excel-preview">
      <h4 class="preview-title">
        数据预览（前 {{ Math.min(meterStore.excelRows.length, 5) }} 行）
        <span class="total-hint">共 {{ meterStore.excelRows.length }} 行</span>
      </h4>

      <div class="table-wrapper">
        <table class="preview-table">
          <thead>
            <tr>
              <th v-for="h in headers" :key="h">{{ h }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, idx) in getPreviewRows()" :key="idx">
              <td v-for="h in headers" :key="h">{{ row[h] || '-' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.excel-upload {
  width: 100%;
}

.excel-preview {
  margin-top: 12px;
}

.preview-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
}

.total-hint {
  font-weight: normal;
  font-size: 12px;
  color: var(--text-tertiary);
}

.table-wrapper {
  overflow-x: auto;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
}

.preview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.preview-table th {
  background: var(--bg-light);
  padding: 8px 12px;
  text-align: left;
  font-weight: 600;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--text-secondary);
  white-space: nowrap;
  border-bottom: 1px solid var(--border-color);
}

.preview-table td {
  padding: 7px 12px;
  border-bottom: 1px solid var(--border-light);
  white-space: nowrap;
}

.preview-table tbody tr {
  transition: background var(--transition-fast);
}

.preview-table tbody tr:hover td {
  background: var(--bg-light);
}

.preview-table tbody tr:last-child td {
  border-bottom: none;
}
</style>
