<template>
  <!-- 右侧面板 228px -->
  <aside class="w-[228px] h-full shrink-0 flex flex-col gap-[10px] px-[14px] pt-[14px] pb-[14px] overflow-y-auto">

    <!-- 今日完成率卡片 -->
    <div class="bg-white rounded-[12px] px-[14px] pt-[12px] pb-[0px] overflow-hidden"
         style="box-shadow: var(--shadow-right-card)">
      <p class="text-[13px] font-semibold text-[var(--color-text-primary)] mb-[8px]">今日完成率</p>

      <!-- 圆形进度图 + 数值 -->
      <div class="flex justify-center mb-[2px]">
        <div class="relative w-[96px] h-[96px] flex items-center justify-center">
          <svg width="96" height="96" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" class="absolute inset-0">
            <!-- 底圆 -->
            <circle cx="60" cy="60" r="50" stroke="#E8EBFD" stroke-width="12"/>
            <!-- 进度圆 -->
            <circle cx="60" cy="60" r="50" stroke="url(#progressGrad)" stroke-width="12"
              :stroke-dasharray="todayProgressDash" stroke-linecap="round"
              transform="rotate(-90 60 60)"
              style="transition: stroke-dasharray 0.4s ease"/>
            <defs>
              <linearGradient id="progressGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#7b9bff"/>
                <stop offset="100%" stop-color="#4b7bf5"/>
              </linearGradient>
            </defs>
          </svg>
          <!-- 中心文字 -->
          <div class="relative z-10 flex flex-col items-center gap-[1px]">
            <span class="text-[20px] font-bold text-[var(--color-primary)] leading-none">{{ todayRate }}%</span>
            <span class="text-[9px] text-[var(--color-text-muted)]">{{ todayDone }} / {{ todayTotal }} 已完成</span>
          </div>
        </div>
      </div>

      <!-- 山峦装饰 SVG -->
      <svg width="200" height="36" viewBox="0 0 200 50" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full">
        <path d="M0 50 Q20 20 40 35 Q60 50 80 25 Q100 0 120 20 Q140 40 160 15 Q180 -5 200 25L200 50Z"
              fill="#b8c9ff" opacity="0.3"/>
        <path d="M0 50 Q30 30 60 40 Q90 50 120 30 Q150 10 200 35L200 50Z"
              fill="#a8bdff" opacity="0.4"/>
      </svg>
    </div>

    <!-- 任务分类统计卡片 -->
    <div class="bg-white rounded-[12px] px-[14px] pt-[12px] pb-[12px]"
         style="box-shadow: var(--shadow-right-card)">
      <p class="text-[13px] font-semibold text-[var(--color-text-primary)] mb-[6px]">任务分类统计</p>

      <div class="flex flex-col gap-[0px]">
        <div
          v-for="cat in categoryStats"
          :key="cat.id"
          class="flex items-center justify-between h-[28px]"
        >
          <div class="flex items-center gap-[8px]">
            <div class="w-[10px] h-[10px] rounded-full" :style="{ backgroundColor: getCategoryColor(cat.id) }"></div>
            <span class="text-[12px] text-[#555]">{{ cat.name }}</span>
          </div>
          <div class="flex items-center gap-[6px]">
            <span class="text-[12px] text-[var(--color-text-muted)]">{{ cat.total }}</span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 5L6 8L9 5" stroke="#bbb" stroke-width="1.4" stroke-linecap="round"/>
            </svg>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="categoryStats.length === 0" class="text-center py-[8px]">
          <span class="text-[12px] text-[var(--color-text-muted)]">暂无分类数据</span>
        </div>
      </div>
    </div>

    <!-- 给自己的话卡片 -->
    <div class="bg-white rounded-[12px] px-[14px] pt-[12px] pb-[12px] relative"
         style="box-shadow: var(--shadow-right-card)">
      <!-- 标题行 -->
      <div class="flex items-center justify-between mb-[6px]">
        <span class="text-[13px] font-semibold text-[var(--color-text-primary)]">给自己的话</span>
        <!-- 管理员入口 -->
        <button v-if="authStore.isAdmin" @click="goManage"
          class="w-[22px] h-[22px] flex items-center justify-center rounded-[6px] hover:bg-[#f0f2ff] transition-colors cursor-pointer"
          title="管理语录">
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
            <path d="M13 3L17 7L7 17H3V13L13 3Z" stroke="#bbb" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
        <!-- 非管理员显示原有图标 -->
        <svg v-else width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 9c0-2 1.5-4 4-4V7c-1.5 0-2.5 1-2.5 2v1H8v5H4V9zM12 9c0-2 1.5-4 4-4V7c-1.5 0-2.5 1-2.5 2v1h2.5v5H12V9z" fill="#D8D8D8"/>
        </svg>
      </div>

      <!-- 正文 - 从 API 获取 -->
      <p v-if="todayQuote" class="text-[12px] text-[var(--color-text-muted)] leading-relaxed mb-[6px]">
        {{ todayQuote.text }}
      </p>
      <p v-else class="text-[12px] text-[var(--color-text-muted)] leading-relaxed mb-[6px]">
        加载中...
      </p>

      <!-- 作者署名 -->
      <div v-if="todayQuote?.author" class="flex justify-end mb-[2px]">
        <span class="text-[11px] text-[var(--color-text-muted)]">— {{ todayQuote.author }}</span>
      </div>

      <!-- 心形 -->
      <div class="flex justify-end">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 17C10 17 2 11.5 2 6.5C2 4 4 2 6.5 2C8 2 9.5 2.8 10 4C10.5 2.8 12 2 13.5 2C16 2 18 4 18 6.5C18 11.5 10 17 10 17Z" stroke="#FF6B9D" stroke-width="1.5" fill="none"/>
        </svg>
      </div>
    </div>

  </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTasksStore } from '../stores/tasks'
import { useAuthStore } from '../stores/auth'
import { quoteApi, type Quote } from '../api/语录'

const router = useRouter()
const tasksStore = useTasksStore()
const authStore = useAuthStore()

const todayQuote = ref<Quote | null>(null)

// 获取今日语录
async function fetchTodayQuote() {
  try {
    todayQuote.value = await quoteApi.getToday()
  } catch {
    todayQuote.value = { id: 0, text: '忙碌的一天开始了，加油！', author: '', enabled: true }
  }
}

function goManage() {
  router.push('/admin/quotes')
}

onMounted(() => {
  fetchTodayQuote()
})

// 今日完成率
const todayTotal = computed(() => tasksStore.stats?.todayTotal ?? 0)
const todayDone = computed(() => tasksStore.stats?.todayDone ?? 0)
const todayRate = computed(() => {
  if (todayTotal.value === 0) return 0
  return Math.round((todayDone.value / todayTotal.value) * 100)
})
// 圆形进度条 dasharray (r=50)
const todayProgressDash = computed(() => {
  const circumference = 2 * Math.PI * 50 // 314.16
  const filled = circumference * (todayRate.value / 100)
  return `${filled} ${circumference}`
})

// 分类统计
const categoryStats = computed(() => tasksStore.stats?.categories ?? [])

// 根据分类ID获取颜色
function getCategoryColor(catId: number): string {
  const cat = tasksStore.categories.find(c => c.id === catId)
  return cat?.color ?? '#aaa'
}
</script>
