<script setup lang="ts">
/**
 * 文件上传区域组件
 * 支持照片上传、文件夹批量上传、Excel 上传、拖拽上传
 */
import { computed, ref } from 'vue'
import { useFileStore } from '../../stores/file.store'
import { useFileUpload } from '../../composables/useFileUpload'
import { formatFileSize } from '../../utils/file'

const COLLAPSE_LIMIT = 5

const props = defineProps<{
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'files-added', files: File[]): void
  (e: 'excel-uploaded', file: File): void
}>()

const fileStore = useFileStore()

// 图片上传
const imageUpload = useFileUpload({ accept: 'image', maxCount: 200 })

// Excel 上传
const excelUpload = useFileUpload({ accept: 'excel', maxCount: 1 })

/** 处理图片文件选择 */
function onImageSelect(event: Event) {
  const files = imageUpload.handleFileSelect(event)
  if (files.length > 0) {
    fileStore.addFiles(files)
    emit('files-added', files)
  }
}

/** 处理 Excel 文件选择 */
function onExcelSelect(event: Event) {
  const files = excelUpload.handleFileSelect(event)
  if (files.length > 0) {
    fileStore.addFiles(files)
    emit('excel-uploaded', files[0])
  }
}

/** 处理拖拽上传 */
function onDrop(event: DragEvent) {
  if (props.disabled) return
  const allFiles = Array.from(event.dataTransfer?.files || [])
  const imageFiles: File[] = []
  const excelFileList: File[] = []

  for (const file of allFiles) {
    const imgResult = imageUpload.validateFile(file)
    const excelResult = excelUpload.validateFile(file)
    if (imgResult.valid) imageFiles.push(file)
    else if (excelResult.valid) excelFileList.push(file)
  }

  if (imageFiles.length > 0) {
    fileStore.addFiles(imageFiles)
    emit('files-added', imageFiles)
  }
  if (excelFileList.length > 0) {
    fileStore.addFiles(excelFileList)
    emit('excel-uploaded', excelFileList[0])
  }
}

/** 移除图片 */
function removeImage(index: number) {
  fileStore.removeImage(index)
}

/** 错误信息 */
const uploadError = computed(() => imageUpload.errorMessage.value || excelUpload.errorMessage.value)

/** 图片列表是否展开 */
const imageListExpanded = ref(false)

/** 是否需要折叠 */
const needCollapse = computed(() => fileStore.imageCount > COLLAPSE_LIMIT)

/** 实际展示的图片列表 */
const displayedImages = computed(() => {
  if (imageListExpanded.value || !needCollapse.value) {
    return fileStore.imageFiles
  }
  return fileStore.imageFiles.slice(0, COLLAPSE_LIMIT)
})

/** 被隐藏的数量 */
const hiddenCount = computed(() => fileStore.imageCount - COLLAPSE_LIMIT)
</script>

<template>
  <div class="upload-area">
    <!-- 拖拽上传区域 -->
    <div
      class="drop-zone"
      :class="{ dragging: imageUpload.isDragging.value, disabled }"
      @dragover.prevent="imageUpload.handleDragOver"
      @dragleave="imageUpload.handleDragLeave"
      @drop.prevent="onDrop"
    >
      <div class="drop-zone-content">
        <div class="drop-icon">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>
        <p class="drop-text">将文件拖拽到此处，或点击下方按钮上传</p>
        <p class="drop-hint">支持 JPG、PNG、BMP 图片和 XLSX、XLS、CSV 表格</p>
      </div>
    </div>

    <!-- 上传按钮组 -->
    <div class="upload-buttons">
      <label class="btn btn-primary" :class="{ disabled }">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        上传照片
        <input
          type="file"
          multiple
          :accept="imageUpload.acceptTypes"
          :disabled="disabled"
          @change="onImageSelect"
          hidden
        />
      </label>

      <label class="btn btn-secondary" :class="{ disabled }">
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
        </svg>
        上传 Excel
        <input
          type="file"
          :accept="excelUpload.acceptTypes"
          :disabled="disabled"
          @change="onExcelSelect"
          hidden
        />
      </label>
    </div>

    <!-- 错误提示 -->
    <div v-if="uploadError" class="upload-error">
      {{ uploadError }}
    </div>

    <!-- 已上传文件列表 -->
    <div v-if="fileStore.hasImages || fileStore.hasExcel" class="file-list">
      <!-- Excel 文件 -->
      <div v-if="fileStore.hasExcel" class="file-section">
        <h4 class="file-section-title">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          Excel 表格 ({{ fileStore.excelCount }})
        </h4>
        <div
          v-for="(item, index) in fileStore.excelFiles"
          :key="'excel-' + index"
          class="file-item excel-item"
        >
          <span class="file-name">{{ item.name }}</span>
          <span class="file-size">{{ formatFileSize(item.size) }}</span>
          <button class="btn-remove" @click="fileStore.clearExcel()" :disabled="disabled">✕</button>
        </div>
      </div>

      <!-- 图片文件 -->
      <div v-if="fileStore.hasImages" class="file-section">
        <h4 class="file-section-title">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          照片文件 ({{ fileStore.imageCount }})
          <button
            v-if="fileStore.imageCount > 1"
            class="btn-clear-all"
            @click="fileStore.clearImages()"
            :disabled="disabled"
          >
            清空全部
          </button>
        </h4>
        <div class="file-grid">
          <div
            v-for="(item, index) in displayedImages"
            :key="'img-' + index"
            class="file-item image-item"
          >
            <span class="file-name" :title="item.name">{{ item.name }}</span>
            <span class="file-size">{{ formatFileSize(item.size) }}</span>
            <button class="btn-remove" @click="removeImage(index)" :disabled="disabled">✕</button>
          </div>
        </div>
        <button
          v-if="needCollapse"
          class="btn-toggle-list"
          @click="imageListExpanded = !imageListExpanded"
        >
          <svg
            class="chevron"
            :class="{ expanded: imageListExpanded }"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
          {{ imageListExpanded ? '收起' : `显示更多（还有 ${hiddenCount} 张）` }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.upload-area {
  width: 100%;
}

.drop-zone {
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-lg);
  padding: 36px 16px;
  text-align: center;
  cursor: pointer;
  transition: all var(--transition-normal);
  background: var(--bg-light);
}

.drop-zone:hover,
.drop-zone.dragging {
  border-color: var(--primary-color);
  background: var(--primary-light);
}

.drop-zone.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.drop-icon {
  color: var(--text-tertiary);
  margin-bottom: 8px;
}

.drop-text {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  margin: 4px 0;
}

.drop-hint {
  font-size: 12px;
  color: var(--text-tertiary);
}

.upload-buttons {
  display: flex;
  gap: 10px;
  margin-top: 16px;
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
  text-decoration: none;
}

.btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--primary-color);
  color: white;
}

.btn-primary:hover:not(.disabled) {
  background: var(--primary-hover);
}

.btn-secondary {
  background: var(--success-color);
  color: white;
}

.btn-secondary:hover:not(.disabled) {
  background: var(--success-hover);
}

.upload-error {
  margin-top: 12px;
  padding: 8px 12px;
  background: var(--danger-light);
  color: var(--danger-color);
  border-radius: var(--radius-sm);
  font-size: 13px;
  border: 1px solid #fecaca;
}

.file-list {
  margin-top: 20px;
}

.file-section {
  margin-bottom: 16px;
}

.file-section-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
}

.btn-clear-all {
  font-size: 12px;
  color: var(--danger-color);
  background: none;
  border: 1px solid var(--danger-color);
  border-radius: var(--radius-sm);
  padding: 2px 8px;
  cursor: pointer;
  margin-left: auto;
  transition: all var(--transition-fast);
}

.btn-clear-all:hover {
  background: var(--danger-color);
  color: white;
}

.file-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 6px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: var(--bg-light);
  border-radius: var(--radius-sm);
  font-size: 13px;
  border: 1px solid var(--border-light);
}

.file-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  color: var(--text-tertiary);
  font-size: 11px;
  white-space: nowrap;
}

.btn-remove {
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 2px 4px;
  font-size: 13px;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.btn-remove:hover {
  color: var(--danger-color);
  background: var(--danger-light);
}

.btn-toggle-list {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  padding: 8px;
  margin-top: 8px;
  background: none;
  border: 1px dashed var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--primary-color);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn-toggle-list:hover {
  background: var(--primary-light);
  border-color: var(--primary-color);
}

.chevron {
  transition: transform var(--transition-normal);
}

.chevron.expanded {
  transform: rotate(180deg);
}
</style>
