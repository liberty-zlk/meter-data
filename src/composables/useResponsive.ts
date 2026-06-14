/**
 * 响应式布局适配
 * 检测当前设备断点，提供响应式状态
 */
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { BREAKPOINTS } from '../constants/config'

/** 断点名称 */
type BreakpointName = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

/**
 * 响应式适配 composable
 */
export function useResponsive() {
  /** 当前窗口宽度 */
  const windowWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1200)

  /** 当前断点名称 */
  const breakpoint = computed<BreakpointName>(() => {
    const w = windowWidth.value
    if (w < BREAKPOINTS.SM) return 'xs'
    if (w < BREAKPOINTS.MD) return 'sm'
    if (w < BREAKPOINTS.LG) return 'md'
    if (w < BREAKPOINTS.XL) return 'lg'
    return 'xl'
  })

  /** 是否为移动端（< 768px） */
  const isMobile = computed(() => windowWidth.value < BREAKPOINTS.MD)

  /** 是否为平板（768px - 991px） */
  const isTablet = computed(() => windowWidth.value >= BREAKPOINTS.MD && windowWidth.value < BREAKPOINTS.LG)

  /** 是否为桌面端（≥ 992px） */
  const isDesktop = computed(() => windowWidth.value >= BREAKPOINTS.LG)

  /** 窗口尺寸变化处理 */
  function handleResize() {
    windowWidth.value = window.innerWidth
  }

  onMounted(() => {
    window.addEventListener('resize', handleResize)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
  })

  return {
    windowWidth,
    breakpoint,
    isMobile,
    isTablet,
    isDesktop,
  }
}
