<script setup lang="ts">
/**
 * 首页 — 主操作页面
 * 组合所有功能组件：上传 → OCR 识别 → Excel 解析 → 匹配 → 导出
 */
import { useFileStore } from '../stores/file.store'
import { useMeterStore } from '../stores/meter.store'
import { useUiStore } from '../stores/ui.store'
import { useResponsive } from '../composables/useResponsive'
import { useExcelParser } from '../components/ExcelUpload/useExcelParser'
import UploadArea from '../components/UploadArea/UploadArea.vue'
import MeterOCR from '../components/MeterOCR/MeterOCR.vue'
import LogPanel from '../components/MeterOCR/LogPanel.vue'
import ExcelUpload from '../components/ExcelUpload/ExcelUpload.vue'
import MatchResult from '../components/MatchResult/MatchResult.vue'
import ExportPanel from '../components/ExportPanel/ExportPanel.vue'

const fileStore = useFileStore()
const meterStore = useMeterStore()
const uiStore = useUiStore()
const { isMobile } = useResponsive()
const { parse } = useExcelParser()

/** 处理图片上传 */
function onFilesAdded() {
  uiStore.addLog(`已添加 ${fileStore.imageCount} 张照片`, 'info')
}

/** 处理 Excel 上传 */
function onExcelUploaded(file: File) {
  parse(file)
}
</script>

<template>
  <div class="home-view">
    <!-- 步骤指示器 -->
    <div class="step-indicator">
      <div class="step" :class="{ active: fileStore.hasImages, done: meterStore.hasRecognition }">
        <span class="step-number">1</span>
        <span class="step-label">上传照片</span>
      </div>
      <div class="step-line" :class="{ active: meterStore.hasRecognition }"></div>
      <div class="step" :class="{ active: meterStore.hasRecognition, done: meterStore.hasExcel }">
        <span class="step-number">2</span>
        <span class="step-label">OCR 识别</span>
      </div>
      <div class="step-line" :class="{ active: meterStore.hasExcel }"></div>
      <div class="step" :class="{ active: meterStore.hasExcel, done: meterStore.hasMatch }">
        <span class="step-number">3</span>
        <span class="step-label">上传 Excel</span>
      </div>
      <div class="step-line" :class="{ active: meterStore.hasMatch }"></div>
      <div class="step" :class="{ active: meterStore.hasMatch }">
        <span class="step-number">4</span>
        <span class="step-label">匹配导出</span>
      </div>
    </div>

    <!-- 主内容区域 -->
    <div class="main-content" :class="{ 'is-mobile': isMobile }">
      <!-- 左栏：上传 + 操作 -->
      <div class="panel left-panel">
        <section class="card">
          <h3 class="card-title">📁 文件上传</h3>
          <UploadArea
            @files-added="onFilesAdded"
            @excel-uploaded="onExcelUploaded"
          />
        </section>

        <section v-if="fileStore.hasImages" class="card">
          <h3 class="card-title">🔍 OCR 识别</h3>
          <MeterOCR />
        </section>

        <section v-if="fileStore.hasExcel" class="card">
          <h3 class="card-title">📊 Excel 数据</h3>
          <ExcelUpload />
        </section>
      </div>

      <!-- 右栏：日志 + 结果 -->
      <div class="panel right-panel">
        <section class="card">
          <h3 class="card-title">📋 操作日志</h3>
          <LogPanel />
        </section>

        <section v-if="meterStore.hasRecognition" class="card">
          <h3 class="card-title">🔗 匹配结果</h3>
          <MatchResult />
        </section>

        <section v-if="meterStore.hasMatch" class="card">
          <h3 class="card-title">📦 导出操作</h3>
          <ExportPanel />
        </section>
      </div>
    </div>

    <!-- 全局提示 -->
    <Transition name="fade">
      <div v-if="uiStore.message" class="global-message" :class="`msg-${uiStore.message.type}`">
        {{ uiStore.message.text }}
      </div>
    </Transition>

    <!-- 加载遮罩 -->
    <Transition name="fade">
      <div v-if="uiStore.loading" class="loading-overlay">
        <div class="loading-content">
          <div class="loading-spinner"></div>
          <p>{{ uiStore.loadingText || '处理中...' }}</p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.home-view {
  max-width: 1400px;
  margin: 0 auto;
  padding: 16px;
}

/* 步骤指示器 */
.step-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  margin-bottom: 24px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.step {
  display: flex;
  align-items: center;
  gap: 6px;
  opacity: 0.4;
  transition: opacity 0.3s;
}

.step.active {
  opacity: 1;
}

.step.done {
  opacity: 0.8;
}

.step-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #e5e7eb;
  color: #6b7280;
  font-size: 13px;
  font-weight: 600;
}

.step.active .step-number {
  background: var(--primary-color, #0070f3);
  color: white;
}

.step.done .step-number {
  background: var(--success-color, #10b981);
  color: white;
}

.step-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary, #333);
}

.step-line {
  width: 40px;
  height: 2px;
  background: #e5e7eb;
  margin: 0 8px;
  transition: background 0.3s;
}

.step-line.active {
  background: var(--success-color, #10b981);
}

/* 主内容 */
.main-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  align-items: start;
}

.main-content.is-mobile {
  grid-template-columns: 1fr;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 卡片 */
.card {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 12px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-color, #e5e7eb);
}

/* 全局提示 */
.global-message {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 10px 24px;
  border-radius: 6px;
  font-size: 14px;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.msg-success {
  background: #dcfce7;
  color: #166534;
}

.msg-error {
  background: #fef2f2;
  color: #dc2626;
}

.msg-warning {
  background: #fef3c7;
  color: #92400e;
}

.msg-info {
  background: #dbeafe;
  color: #1d4ed8;
}

/* 加载遮罩 */
.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.loading-content {
  background: white;
  padding: 32px;
  border-radius: 12px;
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: var(--primary-color, #0070f3);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式 */
@media (max-width: 576px) {
  .step-indicator {
    flex-wrap: wrap;
    gap: 4px;
  }

  .step-label {
    display: none;
  }

  .step-line {
    width: 20px;
  }

  .home-view {
    padding: 8px;
  }
}
</style>
