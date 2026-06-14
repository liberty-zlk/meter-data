/**
 * 通用文件上传逻辑
 * 处理文件选择、类型校验、拖拽上传
 */
import { ref } from 'vue'
import { isImageFile, isExcelFile, formatFileSize } from '../utils/file'
import { IMAGE_EXTENSIONS, EXCEL_EXTENSIONS } from '../constants/app'

/** 上传配置 */
interface UploadOptions {
  /** 接受的文件类型：'image' | 'excel' | 'all' */
  accept?: 'image' | 'excel' | 'all'
  /** 最大文件大小（字节），默认 50MB */
  maxSize?: number
  /** 最大文件数量 */
  maxCount?: number
}

/** 文件校验结果 */
interface ValidationResult {
  valid: boolean
  message: string
}

/**
 * 文件上传 composable
 */
export function useFileUpload(options: UploadOptions = {}) {
  const { accept = 'all', maxSize = 50 * 1024 * 1024, maxCount = 100 } = options

  /** 是否正在拖拽 */
  const isDragging = ref(false)

  /** 错误提示 */
  const errorMessage = ref('')

  /** 获取 accept 属性值 */
  const acceptTypes = (() => {
    if (accept === 'image') return IMAGE_EXTENSIONS.join(',')
    if (accept === 'excel') return EXCEL_EXTENSIONS.join(',')
    return [...IMAGE_EXTENSIONS, ...EXCEL_EXTENSIONS].join(',')
  })()

  /** 校验单个文件 */
  function validateFile(file: File): ValidationResult {
    // 类型校验
    if (accept === 'image' && !isImageFile(file)) {
      return { valid: false, message: `"${file.name}" 不是支持的图片格式` }
    }
    if (accept === 'excel' && !isExcelFile(file)) {
      return { valid: false, message: `"${file.name}" 不是支持的 Excel 格式` }
    }
    if (accept === 'all' && !isImageFile(file) && !isExcelFile(file)) {
      return { valid: false, message: `"${file.name}" 不是支持的文件格式` }
    }

    // 大小校验
    if (file.size > maxSize) {
      return {
        valid: false,
        message: `"${file.name}" 文件大小 (${formatFileSize(file.size)}) 超过限制 (${formatFileSize(maxSize)})`,
      }
    }

    return { valid: true, message: '' }
  }

  /** 处理文件选择（input change 事件） */
  function handleFileSelect(event: Event): File[] {
    const input = event.target as HTMLInputElement
    if (!input.files) return []
    return processFileList(Array.from(input.files))
  }

  /** 处理拖拽放置 */
  function handleDrop(event: DragEvent): File[] {
    isDragging.value = false
    if (!event.dataTransfer?.files) return []
    return processFileList(Array.from(event.dataTransfer.files))
  }

  /** 处理拖拽进入 */
  function handleDragOver(event: DragEvent) {
    event.preventDefault()
    isDragging.value = true
  }

  /** 处理拖拽离开 */
  function handleDragLeave() {
    isDragging.value = false
  }

  /** 处理文件列表 */
  function processFileList(files: File[]): File[] {
    errorMessage.value = ''
    const validFiles: File[] = []

    // 数量限制
    if (files.length > maxCount) {
      errorMessage.value = `文件数量超过限制（最多 ${maxCount} 个）`
      files = files.slice(0, maxCount)
    }

    for (const file of files) {
      const result = validateFile(file)
      if (result.valid) {
        validFiles.push(file)
      } else if (!errorMessage.value) {
        errorMessage.value = result.message
      }
    }

    return validFiles
  }

  return {
    isDragging,
    errorMessage,
    acceptTypes,
    validateFile,
    handleFileSelect,
    handleDrop,
    handleDragOver,
    handleDragLeave,
  }
}
