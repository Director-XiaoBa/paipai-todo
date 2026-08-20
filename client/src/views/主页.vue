<template>
  <div class="w-screen h-screen overflow-hidden bg-[#EDEEF5]">
    <!-- 居中缩放容器 -->
    <div class="absolute inset-0 flex items-center justify-center">
      <!-- 1280×720 画布 -->
      <div
        ref="canvasRef"
        :style="canvasStyle"
        class="bg-[var(--color-bg-page)] overflow-hidden"
      >
        <!-- 主框架：横向三栏布局 -->
        <div class="w-[1280px] h-[720px] flex flex-row overflow-hidden pb-[20px]">
          <!-- 左侧边栏 160px -->
          <Sidebar />

          <!-- 中间主内容区 -->
          <MainContent />

          <!-- 右侧面板 228px -->
          <RightPanel />
        </div>
      </div>

      <!-- 全局弹窗（确认弹窗 + Toast 提示） -->
      <GlobalDialog />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Sidebar from '../components/Sidebar.vue'
import MainContent from '../components/MainContent.vue'
import RightPanel from '../components/RightPanel.vue'
import GlobalDialog from '../components/GlobalDialog.vue'
import { useTasksStore } from '../stores/tasks'

const tasksStore = useTasksStore()

const CANVAS_W = 1280
const CANVAS_H = 720

const viewportW = ref(window.innerWidth)
const viewportH = ref(window.innerHeight)

function updateViewport() {
  viewportW.value = window.innerWidth
  viewportH.value = window.innerHeight
}

onMounted(() => {
  window.addEventListener('resize', updateViewport)
  // 应用设置中的主题色
  const stored = localStorage.getItem('paipai_settings')
  if (stored) {
    try {
      const settings = JSON.parse(stored)
      if (settings.accentColor) {
        document.documentElement.style.setProperty('--color-primary', settings.accentColor)
      }
    } catch {}
  }
  tasksStore.fetchAll()
})
onUnmounted(() => window.removeEventListener('resize', updateViewport))

const canvasStyle = computed(() => {
  const scale = Math.min(viewportW.value / CANVAS_W, viewportH.value / CANVAS_H)
  return {
    width: `${CANVAS_W}px`,
    height: `${CANVAS_H}px`,
    transform: `scale(${scale})`,
  }
})
</script>
