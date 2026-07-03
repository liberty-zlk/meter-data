<script setup lang="ts">
/**
 * 设置页（预留骨架） — 桌面端优先
 */
</script>

<template>
  <div class="settings-view">
    <h2>系统设置</h2>
    <p class="page-desc">配置识别参数和导出规则</p>

    <div class="settings-grid">
      <div class="settings-card">
        <div class="card-header">
          <div class="card-icon ocr-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
          </div>
          <div>
            <h3>OCR 识别参数</h3>
            <p class="card-desc">调整条形码识别灵敏度和策略</p>
          </div>
        </div>
        <div class="card-body">
          <div class="setting-item coming-soon">
            <span class="setting-label">识别策略</span>
            <span class="setting-value tag-soon">开发中</span>
          </div>
          <div class="setting-item coming-soon">
            <span class="setting-label">预处理参数</span>
            <span class="setting-value tag-soon">开发中</span>
          </div>
        </div>
      </div>

      <div class="settings-card">
        <div class="card-header">
          <div class="card-icon excel-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          </div>
          <div>
            <h3>Excel 列映射</h3>
            <p class="card-desc">自定义 Excel 表格的列映射关系</p>
          </div>
        </div>
        <div class="card-body">
          <div class="setting-item coming-soon">
            <span class="setting-label">资产编号列</span>
            <span class="setting-value tag-soon">开发中</span>
          </div>
          <div class="setting-item coming-soon">
            <span class="setting-label">用户编号列</span>
            <span class="setting-value tag-soon">开发中</span>
          </div>
        </div>
      </div>

      <div class="settings-card">
        <div class="card-header">
          <div class="card-icon rename-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </div>
          <div>
            <h3>命名规则</h3>
            <p class="card-desc">自定义文件重命名格式</p>
          </div>
        </div>
        <div class="card-body">
          <div class="setting-item coming-soon">
            <span class="setting-label">命名模板</span>
            <span class="setting-value tag-soon">开发中</span>
          </div>
        </div>
      </div>

      <div class="settings-card">
        <div class="card-header">
          <div class="card-icon theme-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
          </div>
          <div>
            <h3>主题设置</h3>
            <p class="card-desc">切换界面主题风格</p>
          </div>
        </div>
        <div class="card-body">
          <div class="setting-item coming-soon">
            <span class="setting-label">界面主题</span>
            <span class="setting-value tag-soon">开发中</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-view {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 32px;
}

.settings-view h2 {
  font-size: 22px;
  font-weight: 700;
  margin: 0;
}

.page-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-top: 6px;
  margin-bottom: 24px;
}

.settings-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.settings-card {
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
  overflow: hidden;
  transition: box-shadow var(--transition-normal);
}

.settings-card:hover {
  box-shadow: var(--shadow-md);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-light);
}

.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.ocr-icon {
  background: #fef3c7;
  color: #d97706;
}

.excel-icon {
  background: #ecfdf5;
  color: #059669;
}

.rename-icon {
  background: #eff6ff;
  color: #2563eb;
}

.theme-icon {
  background: #faf5ff;
  color: #9333ea;
}

.card-header h3 {
  font-size: 15px;
  font-weight: 600;
  margin: 0;
  color: var(--text-primary);
}

.card-desc {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 2px;
}

.card-body {
  padding: 16px 24px;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-light);
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item.coming-soon {
  opacity: 0.6;
}

.setting-label {
  font-size: 14px;
  color: var(--text-primary);
}

.setting-value {
  font-size: 13px;
}

.tag-soon {
  background: #f1f5f9;
  color: var(--text-tertiary);
  padding: 3px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}
</style>
