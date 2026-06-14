/**
 * 通用类型定义
 */

/** 文件上传状态 */
export interface UploadFile {
  file: File
  name: string
  size: number
  type: string
  status: 'ready' | 'processing' | 'done' | 'error'
}

/** 操作日志条目 */
export interface LogEntry {
  timestamp: Date
  level: 'info' | 'warn' | 'error' | 'success'
  message: string
}
