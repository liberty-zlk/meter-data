/**
 * 电表资产编号识别服务
 *
 * 识别策略（纯前端，无需API）：
 * 1. PaddleOCR.js（百度最新浏览器端OCR，PP-OCRv6模型，更快更准）
 * 2. Tesseract.js（备用，离线可用）
 *
 * 资产编号格式：5位数字 + 2位字母 + 17位数字 = 24位
 * 数字前缀：09001 或 03001
 * 字母组合：DY、SF、SD、DD
 * 示例：09001DY00000021602227871
 *
 * 模块资产编号格式：09001EM + 17位数字 = 24位（一般新表才有）
 */

import { BrowserMultiFormatReader } from '@zxing/library'

const barcodeReader = new BrowserMultiFormatReader()

// ==================== 已知规则常量 ====================

/** 已知的数字前缀（前5位） */
const KNOWN_PREFIXES = ['09001', '03001'] as const

/** 宽松正则：09001|03001 + 2位字母 + 17位数字（用于初步筛选） */
const LOOSE_CODE_PATTERN = /^(09001|03001)[A-Za-z]{2}\d{17}$/i

/** 模块资产编号正则：09001EM + 17位数字 = 24位 */
const MODULE_CODE_PATTERN = /^09001EM\d{17}$/i

// ==================== 编码提取器 ====================

class CodeExtractor {
  /** 判断是否为模块资产编号（09001EM开头） */
  private static isModuleCode(code: string): boolean {
    return MODULE_CODE_PATTERN.test(code)
  }

  /**
   * 提取所有资产编号（一张照片可能有新旧2个电表）
   * 排除模块资产编号（09001EM开头），由 extractModuleCodes 单独提取
   */
  static extractAll(text: string): string[] {
    const cleaned = text
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    console.log('[编码提取] 原始文本:', cleaned)

    const found = new Set<string>()

    // 策略1: 精确匹配 — (09001|03001) + 已知字母(DY/SF/SD/DD) + 17位数字
    const strictPattern = /(09001|03001)(DY|SF|SD|DD)\d{17}/gi
    const strictMatches = cleaned.match(strictPattern)
    if (strictMatches) {
      for (const m of strictMatches) {
        const upper = m.toUpperCase()
        if (!CodeExtractor.isModuleCode(upper)) {
          found.add(upper)
        }
      }
    }

    // 策略2: 宽松匹配 — (09001|03001) + 任意2位字母 + 17位数字（排除模块编号）
    const loosePattern = /(09001|03001)[A-Za-z]{2}\d{17}/gi
    const looseMatches = cleaned.match(loosePattern)
    if (looseMatches) {
      for (const m of looseMatches) {
        const upper = m.toUpperCase()
        if (!CodeExtractor.isModuleCode(upper)) {
          found.add(upper)
        }
      }
    }

    // 策略3: 逐行搜索已知前缀（避免跨行错误拼接）
    const lines = text.split(/[\r\n]+/)
    for (const line of lines) {
      const lineClean = line.replace(/[^0-9A-Za-z]/g, '')
      for (const prefix of KNOWN_PREFIXES) {
        const re = new RegExp(prefix, 'g')
        let m
        while ((m = re.exec(lineClean)) !== null) {
          if (m.index + 24 <= lineClean.length) {
            const candidate = lineClean.substring(m.index, m.index + 24).toUpperCase()
            if (LOOSE_CODE_PATTERN.test(candidate) && !CodeExtractor.isModuleCode(candidate)) {
              found.add(candidate)
            }
          }
        }
      }
    }

    // 策略4: 逐行分段组合（仅在单行内组合数字段和字母段）
    for (const line of lines) {
      const tokens = line
        .replace(/[^0-9A-Za-z]/g, ' ')
        .split(/\s+/)
        .filter(t => t.trim())
      let allDigits = '',
        letters = ''
      for (const token of tokens) {
        if (/^\d+$/.test(token)) allDigits += token
        else if (/^[A-Za-z]{1,4}$/i.test(token)) letters += token.toUpperCase()
      }
      if (allDigits.length >= 22 && letters.length >= 2) {
        for (const prefix of KNOWN_PREFIXES) {
          if (allDigits.startsWith(prefix)) {
            const remaining = allDigits.substring(5)
            const combined = prefix + letters.substring(0, 2) + remaining.substring(0, 17)
            if (
              combined.length === 24 &&
              LOOSE_CODE_PATTERN.test(combined) &&
              !CodeExtractor.isModuleCode(combined)
            ) {
              found.add(combined)
            }
          }
        }
      }
    }

    const results = [...found]
    if (results.length > 0) {
      console.log('[编码提取] 提取到', results.length, '个资产编号:', results)
    } else {
      console.log('[编码提取] 未找到有效编码')
    }
    return results
  }

  /** 提取第一个资产编号（兼容旧调用） */
  static extract(text: string): string | null {
    const all = CodeExtractor.extractAll(text)
    return all.length > 0 ? all[0]! : null
  }

  /** 提取模块资产编号（09001EM开头 + 17位数字 = 24位，一般新表才有） */
  static extractModuleCodes(text: string): string[] {
    const cleaned = text
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    const found = new Set<string>()

    // 精确匹配：09001EM + 17位数字
    const modulePattern = /09001EM\d{17}/gi
    const matches = cleaned.match(modulePattern)
    if (matches) {
      for (const m of matches) {
        found.add(m.toUpperCase())
      }
    }

    // 逐行搜索前缀 09001EM（处理OCR将EM拆开或粘连的情况）
    const lines = text.split(/[\r\n]+/)
    for (const line of lines) {
      const lineClean = line.replace(/[^0-9A-Za-z]/g, '')
      const re = /09001[A-Za-z]{2}/gi
      let m
      while ((m = re.exec(lineClean)) !== null) {
        if (m.index + 24 <= lineClean.length) {
          const candidate = lineClean.substring(m.index, m.index + 24).toUpperCase()
          if (MODULE_CODE_PATTERN.test(candidate)) {
            found.add(candidate)
          }
        }
      }
    }

    // 跨行合并：处理 OCR 将一个模块编号拆分到多行的情况
    // 例："资产编码：" 标签下被拆为 09001EM01008 / 622401660104 两行
    const rawLines = text.split(/[\r\n]+/).map(l => l.replace(/[^0-9A-Za-z]/g, ''))
    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i]
      // 仅处理以 09001EM 开头且长度不足的行（严格限定模块前缀，避免误拼 09001FE 等）
      if (!/^09001EM/i.test(line) || line.length >= 24) continue

      // 向后拼接后续短字母数字行，直到长度 ≥ 24
      let combined = line
      for (let j = i + 1; j < rawLines.length; j++) {
        const next = rawLines[j]
        if (!next || !/^[0-9A-Za-z]{1,20}$/.test(next)) break
        combined += next
        if (combined.length >= 24) break
      }

      const m = /09001EM\d{17}/i.exec(combined)
      if (m) {
        found.add(m[0].toUpperCase())
      }
    }

    const results = [...found]
    if (results.length > 0) {
      console.log('[模块编码提取] 提取到', results.length, '个模块资产编号:', results)
    }
    return results
  }
}

// ==================== 图像处理器 ====================

class ImageProcessor {
  static async loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        if (img.naturalWidth === 0 || img.naturalHeight === 0) {
          reject(new Error('图片尺寸无效'))
          return
        }
        resolve(img)
      }
      img.onerror = () => reject(new Error('图片加载失败'))
      img.src = URL.createObjectURL(file)
    })
  }

  static revokeImage(img: HTMLImageElement): void {
    if (img.src.startsWith('blob:')) URL.revokeObjectURL(img.src)
  }
}

// ==================== 条形码识别引擎 ====================

class BarcodeEngine {
  static async recognize(imgElement: HTMLImageElement): Promise<string | null> {
    try {
      const result = await barcodeReader.decodeFromImageElement(imgElement)
      const text = result.getText()
      if (text?.trim()) {
        console.log('[条形码] 成功:', text)
        return text.trim()
      }
    } catch {
      console.log('[条形码] 未识别到')
    }
    return null
  }
}

// ==================== PaddleOCR.js 引擎 ====================

class PaddleOCREngine {
  private static ocrInstance: any = null
  private static initializing: Promise<any> | null = null

  static async init(): Promise<any> {
    if (PaddleOCREngine.ocrInstance) return PaddleOCREngine.ocrInstance
    if (PaddleOCREngine.initializing) return PaddleOCREngine.initializing

    PaddleOCREngine.initializing = (async () => {
      try {
        console.log('[PaddleOCR] 开始初始化...')
        const { PaddleOCR } = await import('@paddleocr/paddleocr-js')

        const ocr = await PaddleOCR.create({
          lang: 'ch',
          ocrVersion: 'PP-OCRv6',
          worker: true,
          ortOptions: {
            backend: 'auto',
          },
        })

        PaddleOCREngine.ocrInstance = ocr
        console.log('[PaddleOCR] 初始化成功')
        return ocr
      } catch (error) {
        console.error('[PaddleOCR] 初始化失败:', error)
        PaddleOCREngine.initializing = null
        throw error
      }
    })()

    return PaddleOCREngine.initializing
  }

  static async recognize(image: File | Blob): Promise<string> {
    try {
      const ocr = await PaddleOCREngine.init()
      console.log('[PaddleOCR] 开始识别...')

      const results = await ocr.predict(image)

      if (!results || results.length === 0) {
        console.log('[PaddleOCR] 未识别到文字')
        return ''
      }

      // 提取识别文本
      const result = results[0]
      let text = ''

      if (result?.items && Array.isArray(result.items)) {
        text = result.items.map((item: any) => item.text || '').join('\n')
      } else if (result?.text) {
        text = typeof result.text === 'string' ? result.text : result.text.join('\n')
      } else if (typeof result === 'string') {
        text = result
      }

      console.log('[PaddleOCR] 识别结果:', text)
      return text
    } catch (error) {
      console.error('[PaddleOCR] 识别失败:', error)
      return ''
    }
  }
}

// ==================== Tesseract.js 离线OCR引擎（备用） ====================

class TesseractEngine {
  static async recognize(image: File): Promise<string> {
    try {
      console.log('[Tesseract] 开始离线OCR...')
      const { createWorker } = await import('tesseract.js')
      const worker = await createWorker('eng')

      await worker.setParameters({
        tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ .',
        tessedit_pageseg_mode: '3' as any,
      })

      const { data } = await worker.recognize(image)
      await worker.terminate()

      console.log('[Tesseract] 识别结果:', (data.text || '').substring(0, 100))
      return data.text || ''
    } catch (error) {
      console.log('[Tesseract] 识别失败:', error)
      return ''
    }
  }
}

// ==================== 主识别函数 ====================

/**
 * 识别电表照片中的资产编号和模块资产编号
 */
export async function recognizeMeterFromImage(
  image: File,
  onProgress?: (progress: number, stage: string) => void
): Promise<{
  assetCodes: string[]
  moduleAssetCodes: string[]
  rawText: string
  valid: boolean
  message: string
}> {
  console.log('[识别] 开始识别:', image.name)
  onProgress?.(0, '正在识别...')

  let imgElement: HTMLImageElement | null = null

  try {
    // ========== 阶段1: 条形码识别 ==========
    onProgress?.(10, '加载图片...')
    imgElement = await ImageProcessor.loadImage(image)

    onProgress?.(15, '尝试条形码识别...')
    const barcodeResult = await BarcodeEngine.recognize(imgElement)

    if (barcodeResult) {
      const cleaned = barcodeResult.toUpperCase().replace(/\s/g, '')
      // 先判断是否为模块资产编号
      if (MODULE_CODE_PATTERN.test(cleaned)) {
        ImageProcessor.revokeImage(imgElement)
        onProgress?.(100, '条形码识别到模块资产编号')
        return {
          assetCodes: [],
          moduleAssetCodes: [cleaned],
          rawText: `条形码(模块): ${cleaned}`,
          valid: true,
          message: '条形码识别到模块资产编号',
        }
      }
      // 再判断是否为资产编号
      if (LOOSE_CODE_PATTERN.test(cleaned)) {
        ImageProcessor.revokeImage(imgElement)
        onProgress?.(100, '条形码识别成功')
        return {
          assetCodes: [cleaned],
          moduleAssetCodes: [],
          rawText: `条形码: ${cleaned}`,
          valid: true,
          message: '条形码识别成功',
        }
      }
    }

    // ========== 阶段2: PaddleOCR.js 识别（优先） ==========
    onProgress?.(30, '使用PaddleOCR识别...')
    try {
      const paddleText = await PaddleOCREngine.recognize(image)
      if (paddleText.trim()) {
        const codes = CodeExtractor.extractAll(paddleText)
        const moduleCodes = CodeExtractor.extractModuleCodes(paddleText)
        if (codes.length > 0 || moduleCodes.length > 0) {
          ImageProcessor.revokeImage(imgElement)
          const parts: string[] = []
          if (codes.length > 0) parts.push(`资产编号: ${codes.join(', ')}`)
          if (moduleCodes.length > 0) parts.push(`模块编号: ${moduleCodes.join(', ')}`)
          onProgress?.(100, `PaddleOCR识别成功`)
          return {
            assetCodes: codes,
            moduleAssetCodes: moduleCodes,
            rawText: `PaddleOCR: ${parts.join('; ')}`,
            valid: codes.length > 0,
            message:
              codes.length > 0
                ? `PaddleOCR识别成功，发现${codes.length}个资产编号${moduleCodes.length > 0 ? `，${moduleCodes.length}个模块编号` : ''}`
                : `PaddleOCR发现${moduleCodes.length}个模块资产编号`,
          }
        }
      }
    } catch (error) {
      console.log('[识别] PaddleOCR失败，尝试备用方案:', error)
    }

    // ========== 阶段3: Tesseract.js 离线OCR（备用） ==========
    onProgress?.(70, '使用离线OCR识别...')
    const tesseractText = await TesseractEngine.recognize(image)

    ImageProcessor.revokeImage(imgElement)

    if (tesseractText.trim()) {
      const codes = CodeExtractor.extractAll(tesseractText)
      const moduleCodes = CodeExtractor.extractModuleCodes(tesseractText)
      if (codes.length > 0 || moduleCodes.length > 0) {
        const parts: string[] = []
        if (codes.length > 0) parts.push(`资产编号: ${codes.join(', ')}`)
        if (moduleCodes.length > 0) parts.push(`模块编号: ${moduleCodes.join(', ')}`)
        onProgress?.(100, `离线OCR识别成功`)
        return {
          assetCodes: codes,
          moduleAssetCodes: moduleCodes,
          rawText: `离线OCR: ${parts.join('; ')}`,
          valid: codes.length > 0,
          message:
            codes.length > 0
              ? `离线OCR识别成功，发现${codes.length}个资产编号${moduleCodes.length > 0 ? `，${moduleCodes.length}个模块编号` : ''}`
              : `离线OCR发现${moduleCodes.length}个模块资产编号`,
        }
      }
    }

    // ========== 阶段4: 识别失败 ==========
    onProgress?.(100, '识别失败')
    return {
      assetCodes: [],
      moduleAssetCodes: [],
      rawText: tesseractText.substring(0, 200),
      valid: false,
      message: '识别失败：未找到符合条件的资产编号（5位数字+2位字母+17位数字）',
    }
  } catch (error) {
    if (imgElement) ImageProcessor.revokeImage(imgElement)
    const errorMsg = error instanceof Error ? error.message : '未知错误'
    console.error('[识别] 异常:', error)
    return {
      assetCodes: [],
      moduleAssetCodes: [],
      rawText: errorMsg,
      valid: false,
      message: `识别失败: ${errorMsg}`,
    }
  }
}

/**
 * 批量识别
 */
export async function recognizeMetersBatch(
  images: File[],
  onFileProgress?: (current: number, total: number) => void,
  onImageProgress?: (progress: number, stage: string) => void
): Promise<
  Array<{
    file: File
    assetCodes: string[]
    moduleAssetCodes: string[]
    rawText: string
    valid: boolean
    message: string
  }>
> {
  const results: Array<{
    file: File
    assetCodes: string[]
    moduleAssetCodes: string[]
    rawText: string
    valid: boolean
    message: string
  }> = []
  for (let i = 0; i < images.length; i++) {
    onFileProgress?.(i + 1, images.length)
    const result = await recognizeMeterFromImage(images[i], onImageProgress)
    results.push({ file: images[i], ...result })
  }
  return results
}
