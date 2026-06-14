<script setup lang="ts">
/**
 * 根组件
 * Header + router-view 布局
 */
import { useRouter } from 'vue-router'
import { APP_TITLE } from './constants/config'

const router = useRouter()
</script>

<template>
  <div class="app-layout">
    <!-- 顶部导航 -->
    <header class="app-header">
      <div class="header-content">
        <div class="header-brand" @click="router.push('/')">
          <span class="brand-icon">⚡</span>
          <h1 class="brand-title">{{ APP_TITLE }}</h1>
        </div>

        <nav class="header-nav">
          <router-link to="/" class="nav-link" active-class="active" :class="{ active: $route.path === '/' }">
            首页
          </router-link>
          <router-link to="/result" class="nav-link" active-class="active">
            结果
          </router-link>
          <router-link to="/settings" class="nav-link" active-class="active">
            设置
          </router-link>
        </nav>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="app-main">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- 底部 -->
    <footer class="app-footer">
      <p>电表照片录入分类系统 · 纯前端应用 · 数据不会上传</p>
    </footer>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-page, #f0f2f5);
}

/* 顶部导航 */
.app-header {
  background: white;
  border-bottom: 1px solid var(--border-color, #e5e7eb);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 16px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.brand-icon {
  font-size: 24px;
}

.brand-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: var(--text-primary, #1a1a1a);
}

.header-nav {
  display: flex;
  gap: 4px;
}

.nav-link {
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 14px;
  color: var(--text-secondary, #666);
  text-decoration: none;
  transition: all 0.2s;
}

.nav-link:hover {
  background: var(--bg-light, #f5f5f5);
  color: var(--text-primary, #333);
}

.nav-link.active {
  background: var(--primary-color, #0070f3);
  color: white;
}

/* 主内容区 */
.app-main {
  flex: 1;
  padding: 16px 0;
}

/* 底部 */
.app-footer {
  text-align: center;
  padding: 16px;
  font-size: 12px;
  color: var(--text-secondary, #999);
  border-top: 1px solid var(--border-color, #e5e7eb);
}

/* 页面过渡 */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.page-leave-to {
  opacity: 0;
}

/* 响应式 */
@media (max-width: 576px) {
  .brand-title {
    font-size: 15px;
  }

  .header-nav {
    gap: 2px;
  }

  .nav-link {
    padding: 4px 10px;
    font-size: 13px;
  }
}
</style>
