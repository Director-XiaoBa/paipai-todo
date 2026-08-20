<template>
  <!-- 顶部工具栏 高60px -->
  <header class="flex items-center justify-between h-[60px] px-[20px] shrink-0">

    <!-- 左侧：视图切换 + 日期导航 -->
    <div class="flex items-center gap-[12px]">
      <!-- 视图切换 pill -->
      <div class="flex items-center gap-[2px] rounded-[20px] p-[3px] border border-[#E0DDFB]">
        <button
          class="h-[30px] px-[16px] text-[13px] rounded-full transition-all duration-200"
          style="font-family: 'ZCOOL QingKe HuangYou', cursive"
          :class="viewMode === 'all' ? 'bg-[var(--color-primary)] text-white font-semibold shadow-sm' : 'text-[#333] font-semibold hover:text-[var(--color-primary)]'"
          @click="$emit('update:viewMode', 'all')"
        >
          全部视图
        </button>
        <button
          class="h-[30px] px-[16px] text-[13px] rounded-full transition-all duration-200"
          style="font-family: 'ZCOOL QingKe HuangYou', cursive"
          :class="viewMode === 'today' ? 'bg-[var(--color-primary)] text-white font-semibold shadow-sm' : 'text-[#333] font-semibold hover:text-[var(--color-primary)]'"
          @click="selectToday"
        >
          今日视图
        </button>
      </div>

      <!-- 日期导航（永久显示） -->
      <div class="flex items-center gap-[6px] h-[36px] px-[10px] bg-white rounded-[20px] border border-[#E0DDFB]"
           :class="viewMode === 'date' ? 'border-[var(--color-primary)] bg-[#f0f3ff]' : 'hover:bg-[#fafaff]'">
        <button class="w-[26px] h-[26px] flex items-center justify-center rounded-full hover:bg-[#f0f0f5] text-[#888] transition-colors" @click="goPrevDay">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M7.5 2.5L4 6l3.5 3.5" stroke="#888" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <input
          type="date"
          :value="viewDate"
          @change="onDateChange"
          class="h-[28px] px-[4px] text-[13px] border-none bg-transparent text-[#333] cursor-pointer outline-none"
        />
        <button class="w-[26px] h-[26px] flex items-center justify-center rounded-full hover:bg-[#f0f0f5] text-[#888] transition-colors" @click="goNextDay">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.5 2.5L8 6l-3.5 3.5" stroke="#888" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
    </div>

    <!-- 右侧：铃铛 + 头像 -->
    <div class="flex items-center gap-[12px]">
      <!-- 铃铛通知 -->
      <div class="relative bell-dropdown">
        <button class="w-[34px] h-[34px] flex items-center justify-center rounded-[8px] hover:bg-[#f5f5f5] transition-colors relative"
                @click="showNotifications = !showNotifications">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 3a5 5 0 0 1 5 5v3.5l1.5 2.5H3.5L5 11.5V8a5 5 0 0 1 5-5z" :stroke="notificationCount > 0 ? '#e57373' : '#555'" stroke-width="1.4" fill="none"/>
            <path d="M8.5 16.5a1.5 1.5 0 0 0 3 0" :stroke="notificationCount > 0 ? '#e57373' : '#555'" stroke-width="1.4" fill="none"/>
          </svg>
          <span v-if="notificationCount > 0" class="absolute top-[2px] right-[2px] min-w-[14px] h-[14px] flex items-center justify-center px-[3px] text-[9px] font-bold text-white bg-[#e57373] rounded-full">{{ notificationCount }}</span>
        </button>

        <!-- 通知下拉面板 -->
        <Transition name="menu-pop">
          <div v-if="showNotifications" class="absolute top-full right-0 mt-[6px] bg-white rounded-[12px] shadow-lg border border-[#eee] w-[320px] z-50 overflow-hidden" @click.stop>
            <!-- 标题 -->
            <div class="px-[16px] py-[12px] border-b border-[#eee]">
              <span class="text-[14px] font-semibold text-[#333]">通知</span>
            </div>
            <!-- 列表 -->
            <div class="max-h-[360px] overflow-y-auto">
              <div v-if="notificationItems.length === 0" class="flex flex-col items-center py-[30px]">
                <div class="text-[32px] mb-[6px]">🎉</div>
                <p class="text-[13px] text-[#999]">暂无待办提醒</p>
              </div>
              <div v-else class="flex flex-col">
                <div v-for="item in notificationItems" :key="item.id"
                  class="flex items-start gap-[10px] px-[16px] py-[10px] border-b border-[#f5f5f5] last:border-b-0 hover:bg-[#fafaff] transition-colors"
                >
                  <div class="w-[6px] h-[6px] rounded-full mt-[6px] shrink-0"
                       :style="{ backgroundColor: item.color }"></div>
                  <div class="flex-1 min-w-0">
                    <p class="text-[13px] text-[#333] truncate">{{ item.text }}</p>
                    <p class="text-[11px] mt-[2px]" :style="{ color: item.color }">{{ item.label }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>

      <!-- 头像 + 下拉菜单 -->
      <div class="relative avatar-dropdown">
        <div class="flex items-center gap-[6px] cursor-pointer h-[36px] px-[6px] rounded-[8px] hover:bg-[#f5f5f5] transition-colors"
             @click="showUserMenu = !showUserMenu">
          <div class="w-[32px] h-[32px] rounded-full flex items-center justify-center text-white text-[13px] font-semibold"
               style="background: linear-gradient(135deg, #ffbdd4, #f096b0)">
            派
          </div>
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg"
               :style="{ transform: showUserMenu ? 'rotate(180deg)' : '', transition: 'transform 0.2s' }">
            <path d="M2.5 3.5L5 6.5L7.5 3.5" stroke="#888" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <!-- 下拉菜单 -->
        <Transition name="menu-pop">
          <div v-if="showUserMenu" class="absolute top-full right-0 mt-[6px] bg-white rounded-[12px] shadow-lg border border-[#eee] py-[4px] w-[140px] z-50" @click.stop>
            <div class="flex items-center gap-[10px] px-[14px] h-[40px] cursor-pointer hover:bg-[#f5f5ff] rounded-[6px] mx-[4px] text-[13px] text-[#555] transition-colors"
                 @click="showUserMenu = false; openProfile()">
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="6" r="3" stroke="currentColor" stroke-width="1.5"/>
                <path d="M3 15c0-3.314 2.686-6 6-6s6 2.686 6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <span>我的</span>
            </div>
            <div class="flex items-center gap-[10px] px-[14px] h-[40px] cursor-pointer hover:bg-[#f5f5ff] rounded-[6px] mx-[4px] text-[13px] text-[#555] transition-colors"
                 @click="showUserMenu = false; $emit('open-settings')">
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                <path d="M9 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" stroke="currentColor" stroke-width="1.4"/>
                <path d="M14.5 9c0-.34-.04-.67-.1-.99l1.6-1.24-1.5-2.6-1.9.77c-.5-.38-1.07-.68-1.68-.88L10.5 2.5h-3l-.42 1.56c-.61.2-1.18-.5-1.68-.88l-1.9-.77-1.5 2.6 1.6 1.24A5.5 5.5 0 0 0 3.5 9c0 .34.04.67.1.99l-1.6 1.24 1.5 2.6 1.9-.77c.5.38 1.07.68 1.68.88L7.5 15.5h3l.42-1.56c.61-.2 1.18-.5 1.68-.88l1.9.77 1.5-2.6-1.6-1.24c.06-.32.1-.65.1-.99z" stroke="currentColor" stroke-width="1.4" fill="none"/>
              </svg>
              <span>设置</span>
            </div>
            <div class="border-t border-[#eee] my-[4px] mx-[8px]"></div>
            <div class="flex items-center gap-[10px] px-[14px] h-[40px] cursor-pointer hover:bg-[#fff0f0] rounded-[6px] mx-[4px] text-[13px] text-[#e57373] transition-colors"
                 @click="handleLogout">
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                <path d="M7 16H4.5a1.5 1.5 0 0 1-1.5-1.5v-11A1.5 1.5 0 0 1 4.5 2H7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M11 12l4-4-4-4M15 8H7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span>退出登录</span>
            </div>
          </div>
        </Transition>
      </div>
    </div>

  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useTasksStore } from '../stores/tasks'
import { confirm } from '../composables/useDialog'
import { useProfileDialog } from '../composables/useProfileDialog'

type ViewMode = 'all' | 'today' | 'date'

const props = defineProps<{
  viewMode: ViewMode
  viewDate: string
}>()

const emit = defineEmits<{
  'update:viewMode': [value: ViewMode]
  'update:viewDate': [value: string]
  'open-settings': []
}>()

const router = useRouter()
const authStore = useAuthStore()
const tasksStore = useTasksStore()
const { openProfile } = useProfileDialog()
const showUserMenu = ref(false)
const showNotifications = ref(false)

// ===== 通知计算 =====
interface NotificationItem {
  id: number
  text: string
  label: string
  color: string
}

const notificationItems = computed<NotificationItem[]>(() => {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const todayEnd = new Date(todayStart)
  todayEnd.setDate(todayEnd.getDate() + 1)
  const tomorrowEnd = new Date(todayEnd)
  tomorrowEnd.setDate(tomorrowEnd.getDate() + 1)

  const items: NotificationItem[] = []
  for (const t of tasksStore.tasks) {
    if (t.done || !t.dueDate) continue
    const due = new Date(t.dueDate)
    if (due < todayStart) {
      // 过期
      const hours = Math.floor((now.getTime() - due.getTime()) / 3600000)
      const label = hours >= 24 ? `已过期 ${Math.floor(hours / 24)} 天` : `已过期 ${hours} 小时`
      items.push({ id: t.id, text: t.text, label, color: '#e57373' })
    } else if (due < todayEnd) {
      // 今天
      const hh = String(due.getHours()).padStart(2, '0')
      const mm = String(due.getMinutes()).padStart(2, '0')
      items.push({ id: t.id, text: t.text, label: `今天 ${hh}:${mm} 到期`, color: '#dd6b20' })
    } else if (due < tomorrowEnd) {
      // 明天
      const hh = String(due.getHours()).padStart(2, '0')
      const mm = String(due.getMinutes()).padStart(2, '0')
      items.push({ id: t.id, text: t.text, label: `明天 ${hh}:${mm} 到期`, color: '#4b7bf5' })
    }
  }
  // 过期排最前
  return items.sort((a, b) => {
    const priority = (c: string) => c === '#e57373' ? 0 : c === '#dd6b20' ? 1 : 2
    return priority(a.color) - priority(b.color)
  }).slice(0, 20) // 最多显示20条
})

const notificationCount = computed(() => notificationItems.value.length)

async function handleLogout() {
  showUserMenu.value = false
  const ok = await confirm({
    title: '退出登录',
    message: '退出后需要重新登录',
    confirmText: '确认退出',
    type: 'danger',
  })
  if (!ok) return
  authStore.logout()
  router.push('/login')
}

function handleClickOutside(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (!target.closest('.avatar-dropdown')) showUserMenu.value = false
  if (!target.closest('.bell-dropdown')) showNotifications.value = false
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))

function todayDateString(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`
}

function selectToday() {
  emit('update:viewDate', todayDateString())
  emit('update:viewMode', 'today')
}

function goPrevDay() {
  const d = new Date(props.viewDate)
  d.setDate(d.getDate() - 1)
  emit('update:viewDate', `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)
  emit('update:viewMode', 'date')
}

function goNextDay() {
  const d = new Date(props.viewDate)
  d.setDate(d.getDate() + 1)
  emit('update:viewDate', `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)
  emit('update:viewMode', 'date')
}

function onDateChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.value) {
    emit('update:viewDate', target.value)
    emit('update:viewMode', 'date')
  }
}
</script>

<style scoped>
.menu-pop-enter-active,
.menu-pop-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.menu-pop-enter-from,
.menu-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
