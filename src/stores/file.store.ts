/**
 * 文件列表状态管理
 * 管理上传的图片文件和 Excel 文件
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UploadFile } from '../types/common.types'
import { isImageFile, isExcelFile } from '../utils/file'

export const useFileStore = defineStore('file', () => {
  /** 上传的图片文件列表 */
  const imageFiles = ref<UploadFile[]>([])

  /** 上传的 Excel 文件列表 */
  const excelFiles = ref<UploadFile[]>([])

  /** 图片文件数量 */
  const imageCount = computed(() => imageFiles.value.length)

  /** Excel 文件数量 */
  const excelCount = computed(() => excelFiles.value.length)

  /** 是否有图片文件 */
  const hasImages = computed(() => imageFiles.value.length > 0)

  /** 是否有 Excel 文件 */
  const hasExcel = computed(() => excelFiles.value.length > 0)

  /** 添加文件（自动分类为图片或 Excel） */
  function addFiles(files: File[]) {
    for (const file of files) {
      const uploadFile: UploadFile = {
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        status: 'ready',
      }

      if (isImageFile(file)) {
        // 去重检查
        if (!imageFiles.value.some(f => f.name === file.name && f.size === file.size)) {
          imageFiles.value.push(uploadFile)
        }
      } else if (isExcelFile(file)) {
        // Excel 只保留最新上传的一个
        excelFiles.value = [uploadFile]
      }
    }
  }

  /** 移除图片文件 */
  function removeImage(index: number) {
    imageFiles.value.splice(index, 1)
  }

  /** 更新图片文件状态 */
  function updateImageStatus(index: number, status: UploadFile['status']) {
    if (imageFiles.value[index]) {
      imageFiles.value[index].status = status
    }
  }

  /** 清空所有文件 */
  function clearAll() {
    imageFiles.value = []
    excelFiles.value = []
  }

  /** 清空图片文件 */
  function clearImages() {
    imageFiles.value = []
  }

  /** 清空 Excel 文件 */
  function clearExcel() {
    excelFiles.value = []
  }

  return {
    imageFiles,
    excelFiles,
    imageCount,
    excelCount,
    hasImages,
    hasExcel,
    addFiles,
    removeImage,
    updateImageStatus,
    clearAll,
    clearImages,
    clearExcel,
  }
})
