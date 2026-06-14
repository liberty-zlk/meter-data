/**
 * 图片预览逻辑
 * 将 File 对象转为 Data URL 用于预览
 */
import { ref } from 'vue'
import { fileToDataUrl } from '../utils/file'

/**
 * 图片预览 composable
 */
export function useImagePreview() {
  /** 当前预览的图片 URL */
  const previewUrl = ref<string | null>(null)

  /** 是否显示预览弹窗 */
  const showPreview = ref(false)

  /** 缓存的预览 URL 映射（文件名 -> Data URL） */
  const previewCache = new Map<string, string>()

  /** 预览指定图片 */
  async function preview(file: File) {
    // 检查缓存
    const cached = previewCache.get(file.name + file.size)
    if (cached) {
      previewUrl.value = cached
      showPreview.value = true
      return
    }

    try {
      const url = await fileToDataUrl(file)
      previewCache.set(file.name + file.size, url)
      previewUrl.value = url
      showPreview.value = true
    } catch {
      previewUrl.value = null
      showPreview.value = false
    }
  }

  /** 关闭预览 */
  function closePreview() {
    showPreview.value = false
    previewUrl.value = null
  }

  /** 获取缩略图 URL */
  async function getThumbnail(file: File): Promise<string | null> {
    const key = `thumb_${file.name}${file.size}`
    const cached = previewCache.get(key)
    if (cached) return cached

    try {
      const url = await fileToDataUrl(file)
      previewCache.set(key, url)
      return url
    } catch {
      return null
    }
  }

  /** 清空缓存 */
  function clearCache() {
    previewCache.clear()
  }

  return {
    previewUrl,
    showPreview,
    preview,
    closePreview,
    getThumbnail,
    clearCache,
  }
}
