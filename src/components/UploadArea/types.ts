/**
 * UploadArea 组件类型定义
 */

/** 上传区域的文件分类 */
export type FileCategory = 'image' | 'excel'

/** 上传区域 Props */
export interface UploadAreaProps {
  /** 是否禁用上传 */
  disabled?: boolean
}

/** 上传区域 Emits */
export interface UploadAreaEmits {
  (e: 'files-added', files: File[]): void
  (e: 'excel-uploaded', file: File): void
}
