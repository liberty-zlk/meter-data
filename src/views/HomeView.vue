<script setup lang="ts">
/**
 * 首页 — 主操作页面
 * 组合所有功能组件：上传 → OCR 识别 → Excel 解析 → 匹配 → 导出
 * 桌面端两栏布局
 */
import { ref } from 'vue'
import { useFileStore } from '../stores/file.store'
import { useMeterStore } from '../stores/meter.store'
import { useUiStore } from '../stores/ui.store'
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
const { parse } = useExcelParser()

/** 日志面板是否展开 */
const logExpanded = ref(false)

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
        <div class="step-circle">
          <svg
            v-if="meterStore.hasRecognition"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span v-else>1</span>
        </div>
        <div class="step-text">
          <span class="step-label">上传照片</span>
          <span class="step-desc">选择电表图片文件</span>
        </div>
      </div>

      <div class="step-connector" :class="{ active: meterStore.hasRecognition }"></div>

      <div class="step" :class="{ active: meterStore.hasRecognition, done: meterStore.hasExcel }">
        <div class="step-circle">
          <svg
            v-if="meterStore.hasExcel"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span v-else>2</span>
        </div>
        <div class="step-text">
          <span class="step-label">OCR 识别</span>
          <span class="step-desc">识别资产编号</span>
        </div>
      </div>

      <div class="step-connector" :class="{ active: meterStore.hasExcel }"></div>

      <div class="step" :class="{ active: meterStore.hasExcel, done: meterStore.hasMatch }">
        <div class="step-circle">
          <svg
            v-if="meterStore.hasMatch"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span v-else>3</span>
        </div>
        <div class="step-text">
          <span class="step-label">上传 Excel</span>
          <span class="step-desc">导入用户数据表</span>
        </div>
      </div>

      <div class="step-connector" :class="{ active: meterStore.hasMatch }"></div>

      <div class="step" :class="{ active: meterStore.hasMatch }">
        <div class="step-circle">4</div>
        <div class="step-text">
          <span class="step-label">匹配导出</span>
          <span class="step-desc">配对并下载文件</span>
        </div>
      </div>
    </div>

    <!-- 主内容区域 — 两栏布局 -->
    <div class="main-content">
      <!-- 左栏：上传 + OCR -->
      <div class="panel">
        <section class="card">
          <div class="card-header">
            <div class="card-icon upload-icon">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <h3 class="card-title">文件上传</h3>
          </div>
          <UploadArea @files-added="onFilesAdded" @excel-uploaded="onExcelUploaded" />
        </section>

        <section v-if="fileStore.hasImages" class="card">
          <div class="card-header">
            <div class="card-icon ocr-icon">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="3" y1="9" x2="21" y2="9" />
                <line x1="9" y1="21" x2="9" y2="9" />
              </svg>
            </div>
            <h3 class="card-title">OCR 识别</h3>
          </div>
          <MeterOCR />
        </section>
      </div>

      <!-- 右栏：Excel + 匹配 + 导出 -->
      <div class="panel">
        <section v-if="fileStore.hasExcel" class="card">
          <div class="card-header">
            <div class="card-icon excel-icon">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <h3 class="card-title">Excel 数据</h3>
          </div>
          <ExcelUpload />
        </section>

        <section v-if="meterStore.hasRecognition" class="card">
          <div class="card-header">
            <div class="card-icon match-icon">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <path d="M20 8v6" />
                <path d="M23 11h-6" />
              </svg>
            </div>
            <h3 class="card-title">匹配结果</h3>
          </div>
          <MatchResult />
        </section>

        <section v-if="meterStore.hasMatch" class="card">
          <div class="card-header">
            <div class="card-icon export-icon">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </div>
            <h3 class="card-title">导出操作</h3>
          </div>
          <ExportPanel />
        </section>
      </div>
    </div>

    <!-- 日志面板 — 底部可折叠 -->
    <div class="log-section" :class="{ expanded: logExpanded }">
      <div class="log-toggle" @click="logExpanded = !logExpanded">
        <div class="log-toggle-left">
          <div class="card-icon log-icon">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <span class="log-toggle-title">操作日志</span>
          <span class="log-badge" v-if="uiStore.logCount > 0">{{ uiStore.logCount }}</span>
        </div>
        <svg
          class="log-chevron"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
      <div class="log-body">
        <LogPanel />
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
  padding: 0 24px;
}

/* 步骤指示器 */
.step-indicator {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 0;
  margin-bottom: 24px;
  padding: 16px 28px;
  background: var(--bg-white);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

.step {
  display: flex;
  align-items: center;
  gap: 10px;
  opacity: 0.4;
  transition: opacity var(--transition-normal);
}

.step.active {
  opacity: 1;
}

.step.done {
  opacity: 0.7;
}

.step-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--border-color);
  color: var(--text-tertiary);
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
  transition: all var(--transition-normal);
}

.step.active .step-circle {
  background: var(--primary-color);
  color: white;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35);
}

.step.done .step-circle {
  background: var(--success-color);
  color: white;
  box-shadow: 0 2px 8px rgba(5, 150, 105, 0.35);
}

.step-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.step-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.step-desc {
  font-size: 12px;
  color: var(--text-tertiary);
}

.step-connector {
  width: 40px;
  height: 2px;
  background: var(--border-color);
  margin: 14px 10px 0;
  border-radius: 1px;
  transition: background var(--transition-normal);
  flex-shrink: 0;
}

.step-connector.active {
  background: var(--success-color);
}

/* 主内容 — 两栏布局 */
.main-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  align-items: start;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 卡片 */
.card {
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
  transition: box-shadow var(--transition-normal);
}

.card:hover {
  box-shadow: var(--shadow-md);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-light);
}

.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.upload-icon {
  background: #eff6ff;
  color: #2563eb;
}

.ocr-icon {
  background: #fef3c7;
  color: #d97706;
}

.excel-icon {
  background: #ecfdf5;
  color: #059669;
}

.match-icon {
  background: #f0f9ff;
  color: #0284c7;
}

.export-icon {
  background: #faf5ff;
  color: #9333ea;
}

.log-icon {
  background: #f8fafc;
  color: #475569;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  margin: 0;
  color: var(--text-primary);
}

/* 日志面板 — 底部可折叠 */
.log-section {
  margin-top: 16px;
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
  overflow: hidden;
}

.log-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  cursor: pointer;
  transition: background var(--transition-fast);
  user-select: none;
}

.log-toggle:hover {
  background: var(--bg-light);
}

.log-toggle-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.log-toggle-left .card-icon {
  width: 28px;
  height: 28px;
}

.log-toggle-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.log-badge {
  background: var(--primary-color);
  color: white;
  font-size: 11px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 10px;
  min-width: 20px;
  text-align: center;
}

.log-chevron {
  color: var(--text-tertiary);
  transition: transform var(--transition-normal);
}

.log-section.expanded .log-chevron {
  transform: rotate(180deg);
}

.log-body {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}

.log-section.expanded .log-body {
  max-height: 400px;
  overflow-y: auto;
}

/* 全局提示 */
.global-message {
  position: fixed;
  top: 76px;
  left: 50%;
  transform: translateX(-50%);
  padding: 10px 24px;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  z-index: 1000;
  box-shadow: var(--shadow-lg);
}

.msg-success {
  background: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}

.msg-error {
  background: #fef2f2;
  color: #991b1b;
  border: 1px solid #fecaca;
}

.msg-warning {
  background: #fffbeb;
  color: #92400e;
  border: 1px solid #fde68a;
}

.msg-info {
  background: #eff6ff;
  color: #1e40af;
  border: 1px solid #bfdbfe;
}

/* 加载遮罩 */
.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.loading-content {
  background: var(--bg-white);
  padding: 40px 48px;
  border-radius: var(--radius-xl);
  text-align: center;
  box-shadow: var(--shadow-xl);
}

.loading-content p {
  margin-top: 16px;
  font-size: 15px;
  color: var(--text-secondary);
}

.loading-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
