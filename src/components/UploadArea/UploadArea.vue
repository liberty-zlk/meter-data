<script setup lang="ts">
/**
 * 文件上传区域组件
 * 支持照片上传、文件夹批量上传、Excel 上传、拖拽上传
 */
import { computed } from 'vue'
import { useFileStore } from '../../stores/file.store'
import { useFileUpload } from '../../composables/useFileUpload'
import { formatFileSize } from '../../utils/file'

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
        <span class="drop-icon">📁</span>
        <p class="drop-text">将文件拖拽到此处，或点击下方按钮上传</p>
        <p class="drop-hint">支持 JPG、PNG、BMP 图片和 XLSX、XLS、CSV 表格</p>
      </div>
    </div>

    <!-- 上传按钮组 -->
    <div class="upload-buttons">
      <label class="btn btn-primary" :class="{ disabled }">
        📷 上传照片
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
        📊 上传 Excel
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
      ⚠️ {{ uploadError }}
    </div>

    <!-- 已上传文件列表 -->
    <div v-if="fileStore.hasImages || fileStore.hasExcel" class="file-list">
      <!-- Excel 文件 -->
      <div v-if="fileStore.hasExcel" class="file-section">
        <h4 class="file-section-title">📊 Excel 表格 ({{ fileStore.excelCount }})</h4>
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
          📷 照片文件 ({{ fileStore.imageCount }})
          <button v-if="fileStore.imageCount > 1" class="btn-clear-all" @click="fileStore.clearImages()" :disabled="disabled">
            清空全部
          </button>
        </h4>
        <div class="file-grid">
          <div
            v-for="(item, index) in fileStore.imageFiles"
            :key="'img-' + index"
            class="file-item image-item"
          >
            <span class="file-name" :title="item.name">{{ item.name }}</span>
            <span class="file-size">{{ formatFileSize(item.size) }}</span>
            <button class="btn-remove" @click="removeImage(index)" :disabled="disabled">✕</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.upload-area {
  width: 100%;
}

.drop-zone {
  border: 2px dashed var(--border-color, #dcdfe6);
  border-radius: 8px;
  padding: 32px 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: var(--bg-light, #fafafa);
}

.drop-zone:hover,
.drop-zone.dragging {
  border-color: var(--primary-color, #0070f3);
  background: var(--bg-hover, #f0f7ff);
}

.drop-zone.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.drop-icon {
  font-size: 40px;
  display: block;
  margin-bottom: 8px;
}

.drop-text {
  font-size: 14px;
  color: var(--text-primary, #333);
  margin: 4px 0;
}

.drop-hint {
  font-size: 12px;
  color: var(--text-secondary, #999);
}

.upload-buttons {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  flex-wrap: wrap;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 8px 20px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
  text-decoration: none;
}

.btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--primary-color, #0070f3);
  color: white;
}

.btn-primary:hover:not(.disabled) {
  background: var(--primary-hover, #0060df);
}

.btn-secondary {
  background: var(--success-color, #10b981);
  color: white;
}

.btn-secondary:hover:not(.disabled) {
  background: var(--success-hover, #059669);
}

.upload-error {
  margin-top: 12px;
  padding: 8px 12px;
  background: #fef2f2;
  color: #dc2626;
  border-radius: 4px;
  font-size: 13px;
}

.file-list {
  margin-top: 20px;
}

.file-section {
  margin-bottom: 16px;
}

.file-section-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-clear-all {
  font-size: 12px;
  color: #dc2626;
  background: none;
  border: 1px solid #dc2626;
  border-radius: 4px;
  padding: 2px 8px;
  cursor: pointer;
}

.btn-clear-all:hover {
  background: #dc2626;
  color: white;
}

.file-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: var(--bg-light, #f5f5f5);
  border-radius: 6px;
  font-size: 13px;
}

.file-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  color: var(--text-secondary, #999);
  font-size: 12px;
  white-space: nowrap;
}

.btn-remove {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  padding: 2px 6px;
  font-size: 14px;
}

.btn-remove:hover {
  color: #dc2626;
}

@media (max-width: 576px) {
  .upload-buttons {
    flex-direction: column;
  }

  .btn {
    width: 100%;
    justify-content: center;
  }

  .file-grid {
    grid-template-columns: 1fr;
  }
}
</style>
