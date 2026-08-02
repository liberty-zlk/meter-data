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
    <div class="table-scroll">
      <table class="match-table">
        <thead>
          <tr>
            <th class="col-index">#</th>
            <th class="col-name">原文件名</th>
            <th class="col-code">资产编号</th>
            <th class="col-module">模块资产</th>
            <th class="col-type">类型</th>
            <th class="col-user">用户编号</th>
            <th class="col-new-name">新文件名</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in results"
            :key="index"
            :class="{ 'row-error': item.status === 'error' }"
          >
            <td class="col-index">{{ index + 1 }}</td>
            <td class="col-name" :title="item.originalName">{{ item.originalName }}</td>
            <td class="col-code">
              <code v-for="code in item.assetCodes" :key="code" class="asset-code">{{ code }}</code>
              <span v-if="item.assetCodes.length === 0" class="no-code">-</span>
            </td>
            <td class="col-module">
              <template v-if="item.moduleAssetCodes.length > 0">
                <code v-for="code in item.moduleAssetCodes" :key="code" class="module-code">{{
                  code
                }}</code>
              </template>
              <span v-else class="no-code">--</span>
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
}

.table-scroll {
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.match-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.match-table th {
  background: var(--bg-light);
  padding: 10px 14px;
  text-align: left;
  font-weight: 600;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--text-secondary);
  white-space: nowrap;
  border-bottom: 1px solid var(--border-color);
}

.match-table td {
  padding: 10px 14px;
  border-bottom: 1px solid var(--border-light);
}

.match-table tbody tr {
  transition: background var(--transition-fast);
}

.match-table tbody tr:hover td {
  background: var(--bg-light);
}

.match-table tbody tr:last-child td {
  border-bottom: none;
}

.row-error td {
  background: var(--danger-light) !important;
}

.col-index {
  width: 44px;
  text-align: center;
  color: var(--text-tertiary);
  font-size: 12px;
}

.col-name {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.col-code {
  max-width: 220px;
}

.asset-code {
  display: inline-block;
  background: var(--primary-light);
  color: var(--primary-color);
  padding: 2px 7px;
  border-radius: var(--radius-sm);
  font-size: 12px;
  margin-right: 4px;
  font-family: var(--font-mono);
}

.col-module {
  max-width: 220px;
}

.module-code {
  display: inline-block;
  background: var(--success-light);
  color: var(--success-color);
  padding: 2px 7px;
  border-radius: var(--radius-sm);
  font-size: 12px;
  margin-right: 4px;
  font-family: var(--font-mono);
}

.no-code {
  color: var(--text-tertiary);
}

.col-type {
  width: 90px;
}

.type-tag {
  display: inline-block;
  padding: 2px 10px;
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
  background: #f1f5f9;
  color: #64748b;
}

.col-user {
  width: 110px;
  font-family: var(--font-mono);
  font-size: 12px;
}

.col-new-name {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
