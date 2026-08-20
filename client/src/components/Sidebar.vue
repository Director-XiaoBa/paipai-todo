<template>
  <!-- 侧边栏 160px 宽，纵向布局 -->
  <aside class="w-[160px] h-full flex flex-col gap-[12px] bg-[var(--color-bg-sidebar)] shrink-0">

    <!-- Logo 区域 -->
    <div class="flex items-center gap-[8px] px-[16px] h-[48px] shrink-0">
      <span class="text-[18px] font-bold whitespace-nowrap leading-none"
            style="font-family: 'ZCOOL KuaiLe', cursive; background: linear-gradient(135deg, #4b7bf5, #8364f0); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; filter: drop-shadow(0 1px 2px rgba(75,123,245,0.15))">
        派派待办清单✨
      </span>
    </div>

    <!-- 导航菜单 -->
    <nav class="flex flex-col gap-[4px] px-[8px]">
      <!-- 清单（选中） -->
      <div
        class="flex items-center gap-[8px] h-[40px] px-[10px] rounded-[8px] cursor-pointer"
        :class="activeNav === 'list' ? 'bg-[var(--color-primary-light)]' : 'hover:bg-[#f5f5f5]'"
        @click="activeNav = 'list'"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="3" width="14" height="2" rx="1" :fill="activeNav === 'list' ? '#4b7bf5' : '#888888'"/>
          <rect x="2" y="8" width="10" height="2" rx="1" :fill="activeNav === 'list' ? '#4b7bf5' : '#888888'"/>
          <rect x="2" y="13" width="12" height="2" rx="1" :fill="activeNav === 'list' ? '#4b7bf5' : '#888888'"/>
        </svg>
        <span class="text-[14px]" :class="activeNav === 'list' ? 'font-semibold text-[var(--color-primary)]' : 'font-normal text-[var(--color-text-secondary)]'">清单</span>
      </div>

      <!-- 回收箱 -->
      <div
        class="flex items-center gap-[8px] h-[40px] px-[10px] rounded-[8px] cursor-pointer"
        :class="activeNav === 'trash' ? 'bg-[var(--color-primary-light)]' : 'hover:bg-[#f5f5f5]'"
        @click="activeNav = 'trash'; showTrash = true"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 5h12M7 5V3.5a1 1 0 011-1h2a1 1 0 011 1V5M5 5l1 9a1 1 0 001 1h4a1 1 0 001-1l1-9" :stroke="activeNav === 'trash' ? '#4b7bf5' : '#888'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </svg>
        <span class="text-[14px]" :class="activeNav === 'trash' ? 'font-semibold text-[var(--color-primary)]' : 'font-normal text-[var(--color-text-secondary)]'">回收箱</span>
        <span v-if="trashCount > 0" class="ml-auto text-[10px] font-semibold text-white bg-[var(--color-primary)] rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-[4px]">{{ trashCount }}</span>
      </div>
    </nav>

    <!-- 全部任务统计卡片 -->
    <div class="mx-[10px] px-[12px] pt-[12px] pb-[10px] bg-white rounded-[10px]" style="box-shadow: var(--shadow-card)">
      <p class="text-[12px] font-semibold text-[var(--color-text-primary)] mb-[8px]">全部任务</p>

      <!-- 数字统计行 -->
      <div class="flex items-start justify-between mb-[8px]">
        <div class="flex flex-col gap-[2px]">
          <span class="text-[11px] text-[var(--color-text-muted)]">任务总数</span>
          <span class="text-[22px] font-bold text-[var(--color-primary)] leading-none">{{ totalCount }}</span>
        </div>
        <div class="w-[1px] h-[36px] bg-[var(--color-border-light)]"></div>
        <div class="flex flex-col gap-[2px]">
          <span class="text-[11px] text-[var(--color-text-muted)]">已完成</span>
          <span class="text-[22px] font-bold text-[var(--color-primary)] leading-none">{{ doneCount }}</span>
        </div>
      </div>

      <!-- 进度文字 -->
      <p class="text-[11px] text-[var(--color-text-disabled)] mb-[8px]">完成率 {{ completionRate }}%</p>

      <!-- 圆形进度 + 文字 -->
      <div class="flex items-center gap-[8px]">
        <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="22" cy="22" r="18" stroke="#E8EBFD" stroke-width="5"/>
          <circle cx="22" cy="22" r="18" stroke="#4b7bf5" stroke-width="5"
            :stroke-dasharray="progressDash" stroke-linecap="round"
            transform="rotate(-90 22 22)"
            style="transition: stroke-dasharray 0.4s ease"/>
        </svg>
        <span class="text-[12px] text-[var(--color-text-muted)]">{{ doneCount }} / {{ totalCount }}</span>
      </div>
    </div>

    <!-- 夜深了激励卡片 -->
    <div class="mx-[10px] px-[12px] pt-[12px] pb-[10px] rounded-[10px]"
         style="background: linear-gradient(to bottom, #dde2fb, #eaedff); box-shadow: var(--shadow-card)">
      <p class="text-[12px] font-semibold text-[var(--color-text-primary)] mb-[4px]">夜深了，辛苦了 🌙</p>
      <p class="text-[11px] text-[var(--color-text-secondary)] leading-snug">早点休息，明天继续加油！</p>
    </div>

    <!-- 回收箱弹窗 -->
    <Teleport to="body">
      <div v-if="showTrash" class="fixed inset-0 z-[999] flex items-center justify-center" @click.self="showTrash = false">
        <div class="absolute inset-0 bg-black/30"></div>
        <div class="relative bg-white rounded-[14px] w-[520px] max-h-[600px] flex flex-col" style="box-shadow: 0 8px 32px rgba(0,0,0,0.15)">
          <!-- 标题 -->
          <div class="flex items-center justify-between px-[20px] py-[16px] border-b border-[#eee]">
            <div class="flex items-center gap-[8px]">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M3 5h14M8 5V3.5a1 1 0 011-1h2a1 1 0 011 1V5M5 5l1 10a1 1 0 001 1h6a1 1 0 001-1l1-10" stroke="#4b7bf5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
              </svg>
              <span class="text-[16px] font-semibold text-[#333]">回收箱</span>
              <span v-if="trashTasks.length > 0" class="text-[12px] text-[#999]">({{ trashTasks.length }} 个任务)</span>
            </div>
            <button class="w-[28px] h-[28px] flex items-center justify-center rounded-full hover:bg-[#f5f5f5]" @click="showTrash = false">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 3l8 8M11 3l-8 8" stroke="#888" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
          </div>

          <!-- 列表 -->
          <div class="flex-1 overflow-y-auto px-[20px] py-[12px]">
            <div v-if="trashLoading" class="text-center py-[40px] text-[14px] text-[#999]">加载中...</div>
            <div v-else-if="trashTasks.length === 0" class="flex flex-col items-center py-[40px]">
              <div class="text-[40px] mb-[8px]">🗑️</div>
              <p class="text-[14px] text-[#999]">回收箱为空</p>
            </div>
            <div v-else class="flex flex-col gap-[8px]">
              <div v-for="t in trashTasks" :key="t.id" class="flex items-center gap-[10px] px-[12px] py-[10px] bg-[#fafafb] rounded-[8px] border border-[#f0f0f5]">
                <div class="flex-1 min-w-0">
                  <p class="text-[13px] text-[#555] truncate">{{ t.text }}</p>
                  <p class="text-[11px] text-[#bbb] mt-[2px]">删除于 {{ formatTrashDate(t.deletedAt) }}</p>
                </div>
                <button class="shrink-0 h-[28px] px-[12px] text-[12px] text-[var(--color-primary)] bg-[#f0f3ff] rounded-[6px] hover:bg-[#e0e8ff] transition-colors" @click="restoreTask(t.id)">还原</button>
                <button class="shrink-0 w-[28px] h-[28px] flex items-center justify-center text-[#ccc] hover:text-red-500 hover:bg-red-50 rounded-[6px] transition-colors" @click="permanentlyDelete(t.id)">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
                </button>
              </div>
            </div>
          </div>

          <!-- 底部操作 -->
          <div v-if="trashTasks.length > 0" class="px-[20px] py-[12px] border-t border-[#eee] flex justify-end">
            <button class="h-[32px] px-[14px] text-[12px] text-[#e57373] border border-[#ffcaca] rounded-[6px] hover:bg-[#fff5f5] transition-colors" @click="emptyTrash">清空回收箱</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 个人信息弹窗 -->
    <Teleport to="body">
      <div v-if="showProfile" class="fixed inset-0 z-[999] flex items-center justify-center" @click.self="showProfile = false">
        <div class="absolute inset-0 bg-black/30"></div>
        <div class="relative bg-white rounded-[14px] w-[380px] overflow-hidden" style="box-shadow: 0 8px 32px rgba(0,0,0,0.15)">
          <!-- 头部：头像 + 用户名 -->
          <div class="flex flex-col items-center pt-[24px] pb-[16px]" style="background: linear-gradient(135deg, #f0f3ff, #e8edff)">
            <div class="w-[64px] h-[64px] rounded-full flex items-center justify-center text-white text-[24px] font-semibold mb-[8px]"
                 style="background: linear-gradient(135deg, #ffbdd4, #f096b0)">
              {{ profileInitial }}
            </div>
            <p class="text-[16px] font-semibold text-[#333]">{{ username }}</p>
            <p class="text-[12px] text-[#999] mt-[2px]">派派待办清单用户</p>
          </div>

          <!-- 统计数据 -->
          <div class="px-[20px] py-[16px]">
            <div class="grid grid-cols-2 gap-[12px] mb-[16px]">
              <div class="bg-[#f8f9ff] rounded-[10px] px-[14px] py-[12px] text-center">
                <p class="text-[22px] font-bold text-[var(--color-primary)] leading-none">{{ profileTotal }}</p>
                <p class="text-[11px] text-[var(--color-text-muted)] mt-[4px]">总任务数</p>
              </div>
              <div class="bg-[#f0fff4] rounded-[10px] px-[14px] py-[12px] text-center">
                <p class="text-[22px] font-bold text-[#38a169] leading-none">{{ profileDone }}</p>
                <p class="text-[11px] text-[var(--color-text-muted)] mt-[4px]">已完成</p>
              </div>
              <div class="bg-[#fff8e6] rounded-[10px] px-[14px] py-[12px] text-center">
                <p class="text-[22px] font-bold text-[#dd6b20] leading-none">{{ profileTodayTotal }}</p>
                <p class="text-[11px] text-[var(--color-text-muted)] mt-[4px]">今日任务</p>
              </div>
              <div class="bg-[#fff0f0] rounded-[10px] px-[14px] py-[12px] text-center">
                <p class="text-[22px] font-bold text-[#e57373] leading-none">{{ profileOverdue }}</p>
                <p class="text-[11px] text-[var(--color-text-muted)] mt-[4px]">过期未完成</p>
              </div>
            </div>

            <!-- 完成率进度条 -->
            <div class="mb-[16px]">
              <div class="flex items-center justify-between mb-[6px]">
                <span class="text-[12px] text-[var(--color-text-muted)]">总完成率</span>
                <span class="text-[12px] font-semibold text-[var(--color-primary)]">{{ profileRate }}%</span>
              </div>
              <div class="h-[8px] bg-[#e8ebfd] rounded-full overflow-hidden">
                <div class="h-full rounded-full transition-all duration-500"
                     :style="{ width: profileRate + '%', background: 'linear-gradient(90deg, #7b9bff, #4b7bf5)' }"></div>
              </div>
            </div>

            <!-- 激励语 -->
            <div class="bg-[#f5f5ff] rounded-[10px] px-[14px] py-[10px] text-center">
              <p class="text-[12px] text-[var(--color-text-secondary)]">{{ motivationalText }}</p>
            </div>
          </div>

          <!-- 关闭按钮 -->
          <div class="px-[20px] pb-[16px]">
            <button class="w-full h-[38px] text-[14px] text-white bg-[var(--color-primary)] rounded-[8px] hover:bg-[#3d6de0] transition-colors" @click="showProfile = false">关闭</button>
          </div>
        </div>
      </div>
    </Teleport>

  </aside>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useTasksStore } from '../stores/tasks'
import { useAuthStore } from '../stores/auth'
import { tasksApi } from '../api/tasks'
import { confirm, showToast } from '../composables/useDialog'
import { useProfileDialog } from '../composables/useProfileDialog'

const tasksStore = useTasksStore()
const authStore = useAuthStore()
const { showProfile } = useProfileDialog()

const activeNav = ref<'list' | 'trash'>('list')

const username = computed(() => authStore.user?.username || '用户')
const profileInitial = computed(() => (authStore.user?.username || '用')[0])
const profileTotal = computed(() => tasksStore.stats?.total ?? 0)
const profileDone = computed(() => tasksStore.stats?.done ?? 0)
const profileTodayTotal = computed(() => tasksStore.stats?.todayTotal ?? 0)
const profileTodayDone = computed(() => tasksStore.stats?.todayDone ?? 0)
const profileOverdue = computed(() => {
  const now = new Date()
  return tasksStore.tasks.filter(t => !t.done && t.dueDate && new Date(t.dueDate) < now).length
})
const profileRate = computed(() => {
  if (profileTotal.value === 0) return 0
  return Math.round((profileDone.value / profileTotal.value) * 100)
})
const motivationalText = computed(() => {
  if (profileTotal.value === 0) return '开始添加你的第一个任务吧！'
  if (profileRate.value === 100) return '太棒了！所有任务都已完成！🎉'
  if (profileOverdue.value > 0) return `有 ${profileOverdue.value} 个任务已过期，加油完成！`
  if (profileTodayDone.value > 0) return `今天已完成 ${profileTodayDone.value} 个任务，继续！`
  return '每一个小任务，都是通往大目标的一步。'
})

// 回收箱
const showTrash = ref(false)
const trashTasks = ref<any[]>([])
const trashLoading = ref(false)
const trashCount = ref(0)

async function loadTrash() {
  trashLoading.value = true
  try {
    trashTasks.value = await tasksApi.listTrash()
    trashCount.value = trashTasks.value.length
  } catch (e) {
    console.error('加载回收箱失败', e)
  } finally {
    trashLoading.value = false
  }
}

async function restoreTask(id: number) {
  try {
    await tasksApi.restoreTask(id)
    trashTasks.value = trashTasks.value.filter(t => t.id !== id)
    trashCount.value = trashTasks.value.length
    await tasksStore.fetchAll()
  } catch (e) {
    console.error('还原任务失败', e)
  }
}

async function permanentlyDelete(id: number) {
  const ok = await confirm({
    title: '永久删除',
    message: '删除后将从回收箱移除，但数据仍保留在数据库中。',
    confirmText: '永久删除',
    type: 'danger',
  })
  if (!ok) return
  try {
    await tasksApi.permanentDelete(id)
    trashTasks.value = trashTasks.value.filter(t => t.id !== id)
    trashCount.value = trashTasks.value.length
    showToast('已永久删除', 'success')
  } catch (e) {
    console.error('永久删除失败', e)
    showToast('永久删除失败')
  }
}

async function emptyTrash() {
  const ok = await confirm({
    title: '清空回收箱',
    message: '所有任务将从回收箱移除，但数据仍保留在数据库中。',
    confirmText: '清空',
    type: 'danger',
  })
  if (!ok) return
  try {
    await tasksApi.emptyTrash()
    trashTasks.value = []
    trashCount.value = 0
    showToast('回收箱已清空', 'success')
  } catch (e) {
    console.error('清空回收箱失败', e)
    showToast('清空回收箱失败')
  }
}

function formatTrashDate(dateStr: string): string {
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return ''
  return `${d.getMonth()+1}月${d.getDate()}日 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

// 打开回收箱时加载
watch(showTrash, (val) => {
  if (val) loadTrash()
})

const totalCount = computed(() => tasksStore.stats?.total ?? 0)
const doneCount = computed(() => tasksStore.stats?.done ?? 0)
const completionRate = computed(() => {
  if (totalCount.value === 0) return 0
  return Math.round((doneCount.value / totalCount.value) * 100)
})
// 圆形进度条 dasharray
const progressDash = computed(() => {
  const circumference = 2 * Math.PI * 18 // r=18 → 113.1
  const filled = circumference * (completionRate.value / 100)
  return `${filled} ${circumference}`
})
</script>
