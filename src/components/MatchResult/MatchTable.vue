<script setup lang="ts">
/**
 * 匹配结果表格组件
 * 展示用户编号、类型、原文件名、新文件名的详细表格
 */
import type { MeterRecognitionResult } from '../../types/meter.types'
import { MeterType } from '../../types/meter.types'

defineProps<{
  results: MeterRecognitionResult[]
}>()

/** 电表类型中文标签 */
function getMeterTypeLabel(type: MeterType): string {
  const labels: Record<string, string> = {
    [MeterType.NEW]: '新表',
    [MeterType.OLD]: '旧表',
    [MeterType.COMBINED]: '新旧合表',
    [MeterType.UNKNOWN]: '未识别',
  }
  return labels[type] || '未知'
}

/** 电表类型标签颜色 */
function getMeterTypeClass(type: MeterType): string {
  const classes: Record<string, string> = {
    [MeterType.NEW]: 'tag-new',
    [MeterType.OLD]: 'tag-old',
    [MeterType.COMBINED]: 'tag-combined',
    [MeterType.UNKNOWN]: 'tag-unknown',
  }
  return classes[type] || ''
}
</script>

<template>
  <div class="match-table-wrapper">
    <div class="table-wrapper">
      <table class="match-table">
        <thead>
          <tr>
            <th class="col-index">#</th>
            <th class="col-name">原文件名</th>
            <th class="col-code">资产编号</th>
            <th class="col-type">类型</th>
            <th class="col-user">用户编号</th>
            <th class="col-new-name">新文件名</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in results" :key="index" :class="{ 'row-error': item.status === 'error' }">
            <td class="col-index">{{ index + 1 }}</td>
            <td class="col-name" :title="item.originalName">{{ item.originalName }}</td>
            <td class="col-code">
              <code v-for="code in item.assetCodes" :key="code" class="asset-code">{{ code }}</code>
              <span v-if="item.assetCodes.length === 0" class="no-code">-</span>
            </td>
            <td class="col-type">
              <span class="type-tag" :class="getMeterTypeClass(item.meterType)">
                {{ getMeterTypeLabel(item.meterType) }}
              </span>
            </td>
            <td class="col-user">{{ item.userId || '-' }}</td>
            <td class="col-new-name" :title="item.renamedName">
              {{ item.renamedName || '-' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.match-table-wrapper {
  overflow-x: auto;
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 6px;
}

.match-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.match-table th {
  background: var(--bg-light, #f9fafb);
  padding: 10px 12px;
  text-align: left;
  font-weight: 600;
  white-space: nowrap;
  border-bottom: 2px solid var(--border-color, #e5e7eb);
  position: sticky;
  top: 0;
  z-index: 1;
}

.match-table td {
  padding: 8px 12px;
  border-bottom: 1px solid var(--border-color, #f0f0f0);
}

.match-table tr:hover td {
  background: var(--bg-hover, #f5f5f5);
}

.row-error td {
  background: #fef2f2 !important;
}

.col-index {
  width: 40px;
  text-align: center;
  color: var(--text-secondary, #999);
}

.col-name {
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.col-code {
  max-width: 200px;
}

.asset-code {
  display: inline-block;
  background: #dbeafe;
  color: #1d4ed8;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 12px;
  margin-right: 4px;
}

.no-code {
  color: var(--text-secondary, #999);
}

.col-type {
  width: 80px;
}

.type-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}

.tag-new {
  background: #dcfce7;
  color: #166534;
}

.tag-old {
  background: #fef3c7;
  color: #92400e;
}

.tag-combined {
  background: #e0e7ff;
  color: #3730a3;
}

.tag-unknown {
  background: #f3f4f6;
  color: #6b7280;
}

.col-user {
  width: 100px;
}

.col-new-name {
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .match-table {
    font-size: 12px;
  }

  .match-table th,
  .match-table td {
    padding: 6px 8px;
  }
}
</style>
