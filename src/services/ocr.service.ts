/**
 * 电表资产编号识别服务
 * 
 * 识别策略（纯前端，无需API）：
 * 1. PaddleOCR.js（百度最新浏览器端OCR，准确率高）
 * 2. Tesseract.js（备用，离线可用）
 * 
 * 资产编号格式：5位数字 + 2位字母 + 17位数字 = 24位
 * 示例：09001DY00000021602227871
 */

import { BrowserMultiFormatReader } from '@zxing/library'

const barcodeReader = new BrowserMultiFormatReader()

// ==================== 字母纠错器 ====================

class LetterCorrector {
  static readonly CONFUSION_MAP: Record<string, string[]> = {
    'J': ['D', 'I', 'L', 'J'],
    'E': ['F', 'B', 'E', 'Y'],
    'D': ['D', 'J', 'O', 'P'],
    'Y': ['Y', 'V', 'E', 'X'],
    'C': ['C', 'G', 'O', 'Q'],
    'G': ['G', 'C', 'O', 'Q'],
    'O': ['O', 'D', 'Q', 'C'],
    'I': ['I', 'J', 'L', 'T'],
    'L': ['L', 'I', 'J', 'T'],
    'B': ['B', 'E', 'R'],
    'V': ['V', 'Y', 'U'],
    'U': ['U', 'V', 'W'],
    'W': ['W', 'U', 'V'],
    'H': ['H', 'A', 'N'],
    'A': ['A', 'H', 'N'],
    'N': ['N', 'H', 'A'],
    'T': ['T', 'I', 'L'],
    'P': ['P', 'D', 'F'],
    'F': ['F', 'E', 'P'],
    'R': ['R', 'B', 'K'],
    'K': ['K', 'R', 'X'],
    'X': ['X', 'K', 'Y'],
    'Q': ['Q', 'O', 'G'],
  }

  static readonly KNOWN_LETTER_CODES = [
    'DY', 'DA', 'DB', 'DC', 'DD', 'DE', 'DF', 'DG', 'DH',
    'DI', 'DJ', 'DK', 'DL', 'DM', 'DN', 'DO', 'DP', 'DQ', 'DR',
    'DS', 'DT', 'DU', 'DV', 'DW', 'DX', 'DZ',
    'AY', 'BY', 'CY', 'EY', 'FY', 'GY', 'HY', 'IY', 'JY', 'KY',
    'LY', 'MY', 'NY', 'OY', 'PY', 'QY', 'RY', 'SY', 'TY', 'UY',
    'VY', 'WY', 'XY', 'YY', 'ZY',
    'CA', 'CB', 'CC', 'CD', 'CE', 'CF', 'CG', 'CH',
  ]

  static correctLetters(letters: string): string {
    const upper = letters.toUpperCase()
    if (LetterCorrector.KNOWN_LETTER_CODES.includes(upper)) return upper

    if (upper.length === 2) {
      const c1Opts = LetterCorrector.CONFUSION_MAP[upper[0]] || [upper[0]]
      const c2Opts = LetterCorrector.CONFUSION_MAP[upper[1]] || [upper[1]]
      for (const c1 of c1Opts) {
        for (const c2 of c2Opts) {
          if (LetterCorrector.KNOWN_LETTER_CODES.includes(c1 + c2)) {
            console.log('[字母纠错]', upper, '→', c1 + c2)
            return c1 + c2
          }
        }
      }
    }

    let best = upper, minDist = Infinity
    for (const known of LetterCorrector.KNOWN_LETTER_CODES) {
      const d = LetterCorrector.editDistance(upper, known)
      if (d < minDist) { minDist = d; best = known }
    }
    if (minDist <= 1) return best
    return upper
  }

  static editDistance(a: string, b: string): number {
    const m = a.length, n = b.length
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
    for (let i = 0; i <= m; i++) dp[i][0] = i
    for (let j = 0; j <= n; j++) dp[0][j] = j
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]
  }

  static correctCode(code: string): string {
    if (code.length !== 24) return code
    const p1 = code.substring(0, 5), lt = code.substring(5, 7), p3 = code.substring(7)
    return p1 + LetterCorrector.correctLetters(lt) + p3
  }
}

// ==================== 编码提取器 ====================

class CodeExtractor {
  static extract(text: string): string | null {
    const cleaned = text.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim()
    console.log('[编码提取] 原始文本:', cleaned)

    // 策略1: 直接匹配 09001XX17位数字
    const pattern = /09001[A-Za-z]{2}\d{17}/gi
    const matches = cleaned.match(pattern) || []
    if (matches.length > 0) {
      const candidate = matches[0]!.toUpperCase()
      console.log('[编码提取] 策略1成功:', candidate)
      return candidate
    }

    // 策略2: 在纯字母数字文本中搜索09001开头
    const alphaNum = cleaned.replace(/[^0-9A-Za-z]/g, '')
    const re = /09001/g
    let m
    while ((m = re.exec(alphaNum)) !== null) {
      if (m.index + 24 <= alphaNum.length) {
        const candidate = alphaNum.substring(m.index, m.index + 24).toUpperCase()
        if (/^09001[A-Z]{2}\d{17}$/.test(candidate)) {
          console.log('[编码提取] 策略2成功:', candidate)
          return candidate
        }
      }
    }

    // 策略3: 分段组合
    const tokens = cleaned.replace(/[^0-9A-Za-z]/g, ' ').split(/\s+/).filter(t => t.trim())
    let allDigits = '', letters = ''
    for (const token of tokens) {
      if (/^\d+$/.test(token)) allDigits += token
      else if (/^[A-Za-z]{1,4}$/i.test(token)) letters += token.toUpperCase()
    }
    if (allDigits.length >= 22 && letters.length >= 2) {
      const remaining = allDigits.replace(/^09001/, '')
      const combined = '09001' + letters.substring(0, 2) + remaining.substring(0, 17)
      if (combined.length === 24 && /^09001[A-Z]{2}\d{17}$/.test(combined)) {
        console.log('[编码提取] 策略3成功:', combined)
        return combined
      }
    }

    console.log('[编码提取] 未找到有效编码')
    return null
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
          ocrVersion: 'PP-OCRv5',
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
 * 识别电表照片中的资产编号
 */
export async function recognizeMeterFromImage(
  image: File,
  onProgress?: (progress: number, stage: string) => void
): Promise<{ assetCodes: string[]; rawText: string; valid: boolean; message: string }> {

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
      if (/^09001[A-Z]{2}\d{17}$/.test(cleaned)) {
        const corrected = LetterCorrector.correctCode(cleaned)
        ImageProcessor.revokeImage(imgElement)
        onProgress?.(100, '条形码识别成功')
        return { assetCodes: [corrected], rawText: `条形码: ${corrected}`, valid: true, message: '条形码识别成功' }
      }
    }

    // ========== 阶段2: PaddleOCR.js 识别（优先） ==========
    onProgress?.(30, '使用PaddleOCR识别...')
    try {
      const paddleText = await PaddleOCREngine.recognize(image)
      if (paddleText.trim()) {
        const code = CodeExtractor.extract(paddleText)
        if (code) {
          const corrected = LetterCorrector.correctCode(code)
          ImageProcessor.revokeImage(imgElement)
          onProgress?.(100, 'PaddleOCR识别成功')
          return { assetCodes: [corrected], rawText: `PaddleOCR: ${corrected}`, valid: true, message: 'PaddleOCR识别成功' }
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
      const code = CodeExtractor.extract(tesseractText)
      if (code) {
        const corrected = LetterCorrector.correctCode(code)
        onProgress?.(100, '离线OCR识别成功')
        return { assetCodes: [corrected], rawText: `离线OCR: ${corrected}`, valid: true, message: '离线OCR识别成功' }
      }
    }

    // ========== 阶段4: 识别失败 ==========
    onProgress?.(100, '识别失败')
    return {
      assetCodes: [],
      rawText: tesseractText.substring(0, 200),
      valid: false,
      message: '识别失败：未找到符合条件的资产编号（5位数字+2位字母+17位数字）',
    }

  } catch (error) {
    if (imgElement) ImageProcessor.revokeImage(imgElement)
    const errorMsg = error instanceof Error ? error.message : '未知错误'
    console.error('[识别] 异常:', error)
    return { assetCodes: [], rawText: errorMsg, valid: false, message: `识别失败: ${errorMsg}` }
  }
}

/**
 * 批量识别
 */
export async function recognizeMetersBatch(
  images: File[],
  onFileProgress?: (current: number, total: number) => void,
  onImageProgress?: (progress: number, stage: string) => void
): Promise<Array<{ file: File; assetCodes: string[]; rawText: string; valid: boolean; message: string }>> {
  const results: Array<{ file: File; assetCodes: string[]; rawText: string; valid: boolean; message: string }> = []
  for (let i = 0; i < images.length; i++) {
    onFileProgress?.(i + 1, images.length)
    const result = await recognizeMeterFromImage(images[i], onImageProgress)
    results.push({ file: images[i], ...result })
  }
  return results
}
