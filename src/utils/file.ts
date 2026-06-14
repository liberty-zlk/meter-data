/**
 * 文件操作工具
 */

/**
 * 判断是否为图片文件
 */
export function isImageFile(file: File | string): boolean {
  const ext = typeof file === 'string' ? file : file.name
  return /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(ext)
}

/**
 * 判断是否为 Excel 文件
 */
export function isExcelFile(file: File | string): boolean {
  const ext = typeof file === 'string' ? file : file.name
  return /\.(xlsx|xls|csv)$/i.test(ext)
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * 将 File 对象转为 ArrayBuffer
 */
export function fileToArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as ArrayBuffer)
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

/**
 * 将 File 对象转为 Data URL（用于预览）
 */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
