---
name: meter-entry-system
description: 电表照片录入分类系统 - Vue3+Vite 纯前端项目开发指引
---

# 电表照片录入分类系统 — 开发 Skill

## 项目概述

基于 **Vue 3 + Vite + TypeScript** 的纯前端电表照片录入分类系统，支持 PC 端和移动端自适应。

核心流程：上传电表照片 → OCR 识别电表资产编号 → 上传 Excel 表格 → 匹配新旧表 → 重命名导出

## 技术栈

| 类别             | 选型                             | 说明                                                                                                     |
| ---------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 框架             | Vue 3.5 + Vite 8 + TypeScript 6  | 项目基础                                                                                                 |
| UI 组件          | `@opentiny/vue`                  | 轻量级 Vue3 组件库，支持响应式                                                                           |
| OCR 识别（主）   | `@paddleocr/paddleocr-js` v0.4.2 | 百度最新浏览器端OCR，基于ONNX Runtime Web，支持WebGPU+Wasm加速，PP-OCRv6模型（3.5M超轻量，比v5更快更准） |
| OCR 识别（备用） | `tesseract.js` v5                | 纯前端OCR备用方案，PaddleOCR失败时使用                                                                   |
| 条形码识别       | `@zxing/library`                 | 浏览器端条形码识别，支持Code 128/39/93、EAN等格式                                                        |
| Excel 处理       | `xlsx` (SheetJS)                 | 支持 .xlsx / .xls / .csv 读写                                                                            |
| 文件下载         | `file-saver`                     | 打包下载 ZIP                                                                                             |
| 打包压缩         | `jszip`                          | 生成 ZIP 压缩包                                                                                          |
| 路由             | `vue-router` v4                  | 页面路由管理                                                                                             |
| 状态管理         | `pinia`                          | 全局状态管理                                                                                             |

## 项目目录结构（模块化）

```
src/
├── main.ts                          # 应用入口（注册插件、挂载）
├── App.vue                          # 根组件（布局 + 路由出口）
├── style.css                        # 全局样式（CSS 变量、重置样式）
│
├── api/                             # API 层（预留，当前纯前端可简化）
│   └── index.ts                     # 统一 API 导出
│
├── assets/                          # 静态资源
│   ├── images/                      # 图片资源
│   └── fonts/                       # 字体文件
│
├── components/                      # 通用组件（每个组件专注一个功能）
│   ├── UploadArea/                  # 文件上传区域组件
│   │   ├── UploadArea.vue           # 主组件
│   │   └── types.ts                 # 类型定义
│   ├── MeterOCR/                    # 电表 OCR 识别组件
│   │   ├── MeterOCR.vue             # 主组件
│   │   ├── useOCR.ts                # OCR 逻辑 composable
│   │   └── LogPanel.vue             # 识别日志面板子组件
│   ├── ExcelUpload/                 # Excel 上传与解析组件
│   │   ├── ExcelUpload.vue          # 主组件
│   │   └── useExcelParser.ts        # Excel 解析 composable
│   ├── MatchResult/                 # 匹配结果展示组件
│   │   ├── MatchResult.vue          # 主组件
│   │   └── MatchTable.vue           # 匹配结果表格
│   ├── StatusBar/                   # 处理状态栏组件
│   │   └── StatusBar.vue            # 进度条 + 状态提示
│   └── ExportPanel/                 # 导出操作组件（二期）
│       └── ExportPanel.vue          # 生成报表 + 打包下载
│
├── composables/                     # 可复用的组合式函数
│   ├── useFileUpload.ts             # 通用文件上传逻辑
│   ├── useImagePreview.ts           # 图片预览逻辑
│   └── useResponsive.ts             # 响应式布局适配
│
├── services/                        # 业务服务层（核心业务逻辑）
│   ├── ocr.service.ts               # OCR 识别服务（PaddleOCR.js + Tesseract.js + ZXing条形码）
│   ├── excel.service.ts             # Excel 解析服务（封装 SheetJS）
│   ├── matcher.service.ts           # 新旧表匹配服务
│   ├── rename.service.ts            # 文件重命名服务
│   └── export.service.ts            # 导出服务（ZIP + Excel，二期）
│
├── stores/                          # Pinia 状态管理
│   ├── meter.store.ts               # 电表数据状态（识别结果、匹配结果）
│   ├── ui.store.ts                  # UI 状态（加载、弹窗等）
│   └── file.store.ts                # 文件列表状态
│
├── views/                           # 页面视图
│   ├── HomeView.vue                 # 首页（主操作页面）
│   ├── ResultView.vue               # 结果查看页
│   └── SettingsView.vue             # 设置页（预留）
│
├── router/                          # 路由配置
│   └── index.ts                     # 路由定义
│
├── types/                           # 全局 TypeScript 类型
│   ├── meter.types.ts               # 电表相关类型
│   ├── excel.types.ts               # Excel 相关类型
│   └── common.types.ts              # 通用类型
│
├── constants/                       # 常量定义
│   ├── app.ts                       # 应用常量（命名模板、正则等）
│   └── config.ts                    # 配置常量
│
├── utils/                           # 工具函数
│   ├── date.ts                      # 日期格式化
│   ├── string.ts                    # 字符串处理
│   └── file.ts                      # 文件操作工具
│
└── plugins/                         # Vue 插件
    └── opentiny.ts                  # OpenTiny 组件库注册
```

## 功能分期实现

### 第一期（当前）：核心 1-5 点

1. **文件上传** — 照片上传 / 文件夹批量上传
2. **OCR 识别** — 从电表照片提取资产编号，实时展示识别日志
3. **Excel 解析** — 上传并解析 .xlsx / .xls / .csv 表格
4. **智能匹配** — 根据资产编号判断新表/旧表/新旧合表，生成用户编号-新（旧）表命名
5. **重命名导出** — 识别到的照片按规则重命名

### 第二期：功能第 6 点

6. **生成报表** — 录入用户编号、旧表资产、旧表电量、新表资产、新表使用量、新封印资产、新/旧模块资产

### 第三期：登录认证

- 手机号登录、微信登录
- Token 管理、会话保持

### 第四期：权限与收费

- 角色权限控制
- 计费策略

## 开发规范

### 文件拆分原则

- **每个文件只负责一个功能**：组件负责 UI 展示，composable 负责逻辑，service 负责业务算法
- **组件文件**：单个 Vue 组件不超过 800 行，超过则拆分子组件
- **composable 文件**：按 `useXxx.ts` 命名，返回状态和方法
- **service 文件**：纯函数，无 UI 依赖，可独立测试

### 组件命名

- 目录使用 PascalCase（如 `UploadArea/`）
- 组件文件使用 PascalCase（如 `UploadArea.vue`）
- composable 使用 camelCase（如 `useFileUpload.ts`）
- service 使用 kebab-case（如 `ocr.service.ts`）

### 响应式适配

- 使用 CSS 媒体查询 + OpenTiny 响应式栅格
- 移动端优先设计思路
- 断点：`xs < 576px`, `sm ≥ 576px`, `md ≥ 768px`, `lg ≥ 992px`, `xl ≥ 1200px`

### OCR 识别策略

- **三级识别方案**（纯前端，无需API）：
  1. **条形码识别**（优先）：使用 `@zxing/library` 识别电表条形码，准确率极高
  2. **PaddleOCR.js 识别**（主力）：百度最新浏览器端OCR，基于ONNX Runtime Web，PP-OCRv6模型（3.5M超轻量），支持WebGPU加速，中文场景准确率远高于Tesseract.js
  3. **Tesseract.js 识别**（备用）：PaddleOCR失败时使用，离线可用
- **资产编号格式**：5位数字 + 2位字母 + 17位数字 = 24位
  - 数字前缀：`09001` 或 `03001`
  - 字母组合：`DY`、`SF`、`SD`、`DD`
  - 示例：`09001DY00000021602227871`、`03001SF00000021602227871`
- **编码提取策略**（4级，按优先级）：
  - 策略1：精确匹配 `(09001|03001)(DY|SF|SD|DD) + 17位数字`，无需纠错直接命中
  - 策略2：宽松匹配 `(09001|03001) + 任意2字母 + 17位数字`，再纠错字母
  - 策略3：纯文本中搜索 `09001`/`03001` 前缀，提取24位后纠错
  - 策略4：分段组合（数字段 + 字母段合并），支持两个前缀
- **字母纠错**：仅针对已知字母组合（DY/SF/SD/DD）进行纠错，基于OCR混淆映射（如 J→D, E→Y, F→S）和编辑距离自动纠错，纠错范围小、速度快、准确率高
- 日志面板实时输出每个步骤的进度
- 支持单张和批量识别

### 匹配规则

```
1. 照片识别出的资产编号 ∈ Excel 新表列 → 新表
2. 照片识别出的资产编号 ∈ Excel 旧表列 → 旧表
3. 同一照片识别出 2 个资产编号，分别在新旧表中 → 新旧合表
4. 未匹配到 → 未识别（单独归类）
```

### 文件命名格式

```
用户编号-新表.扩展名        → 新表照片
用户编号-旧表.扩展名        → 旧表照片
用户编号-新旧合表.扩展名    → 新旧合照照片
```

## 依赖安装命令

```bash
npm install @opentiny/vue@3 @paddleocr/paddleocr-js tesseract.js @zxing/library xlsx file-saver jszip vue-router pinia
```

## 关键实现注意事项

1. **OCR 性能**：PaddleOCR.js PP-OCRv6模型约3.5M（超轻量），首次加载含WASM运行时约26MB；支持 Worker 模式不阻塞主线程；Tesseract.js 首次加载约 14MB
2. **识别优先级**：条形码识别 → PaddleOCR.js → Tesseract.js，按顺序尝试，任一成功即返回
3. **字母纠错**：OCR识别的字母可能有误（如 DY→JE），系统会基于混淆映射和已知编码列表自动纠错
4. **大文件处理**：批量照片需分片处理，避免内存溢出
5. **Excel 兼容性**：使用 SheetJS 的 `read()` 方法，设置 `type: 'array'` 兼容所有格式
6. **ZIP 下载**：使用 JSZip 打包重命名后的文件，FileSaver 触发下载
7. **用户体验**：识别过程显示进度条和日志，禁止用户重复操作
8. **纯前端限制**：所有数据存储在浏览器内存，刷新即丢失，需及时保存/下载

## 页面布局设计

```
┌─────────────────────────────────────────────┐
│  Header: 系统标题 + 状态指示                  │
├──────────────┬──────────────────────────────┤
│  上传区域     │  识别日志面板                  │
│  [上传照片]   │  [识别进度条]                 │
│  [上传文件夹] │  日志行 1                     │
│  [上传Excel] │  日志行 2                     │
│  已选文件列表 │  ...                         │
├──────────────┴──────────────────────────────┤
│  匹配结果表格                                 │
│  用户编号 | 类型 | 原文件名 | 新文件名       │
├─────────────────────────────────────────────┤
│  Footer: [打包下载]  [清空重置]              │
└─────────────────────────────────────────────┘
```

## 响应式布局

- **PC 端（≥768px）**：左右分栏，左侧上传区，右侧日志区
