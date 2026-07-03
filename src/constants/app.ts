/**
 * 应用常量
 */

/** 文件命名模板 */
export const FILE_NAME_TEMPLATES = {
  NEW_METER: (userId: string) => `${userId}-新表`,
  OLD_METER: (userId: string) => `${userId}-旧表`,
  COMBINED_METER: (userId: string) => `${userId}-新旧合表`,
  UNKNOWN: (userId: string) => `${userId}-未识别`,
} as const

/** 支持的 Excel 文件扩展名 */
export const EXCEL_EXTENSIONS = ['.xlsx', '.xls', '.csv']

/** 支持的图片文件扩展名 */
export const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']

/** 资产编号正则（24位：09001|03001 + 2位字母 + 17位数字） */
export const ASSET_CODE_REGEX = /^(09001|03001)[A-Z]{2}\d{17}$/i

/** 条形码预处理策略顺序（按优先级排列） */
export const BARCODE_PREPROCESS_ORDER = ['none', 'grayscale', 'binarize', 'sharpen'] as const

/** Tesseract OCR 配置 */
export const TESSERACT_CONFIG = {
  lang: 'eng',
  /** PSM 模式：6 = 假设为均匀文本块（适合电表标签的文字排列） */
  psm: 6,
}

/** Tesseract 语言配置（兼容旧代码引用） */
export const TESSERACT_LANG = TESSERACT_CONFIG.lang
