<script setup lang="ts">
/**
 * 设置页（预留骨架）
 */
</script>

<template>
  <div class="settings-view">
    <h2>⚙️ 系统设置</h2>
    <div class="settings-card">
      <p class="placeholder-text">设置功能正在开发中，敬请期待...</p>
      <ul class="feature-list">
        <li>🔧 OCR 识别参数配置</li>
        <li>📋 Excel 列映射自定义</li>
        <li>📝 文件命名规则自定义</li>
        <li>🎨 主题切换</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.settings-view {
  max-width: 800px;
  margin: 0 auto;
  padding: 16px;
}

.settings-view h2 {
  font-size: 20px;
  margin-bottom: 16px;
}

.settings-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.placeholder-text {
  color: var(--text-secondary, #999);
  margin-bottom: 16px;
}

.feature-list {
  list-style: none;
  padding: 0;
}

.feature-list li {
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color, #f0f0f0);
  font-size: 14px;
}
</style>
