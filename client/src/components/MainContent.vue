<template>
  <!-- 主内容区 — 不带 max-height，由父级 720px 画布约束高度 -->
  <main class="flex-1 flex flex-col bg-white rounded-[12px] overflow-hidden min-w-0" style="box-shadow: var(--shadow-card); min-height: 0;">

    <!-- 顶部工具栏 — shrink-0 不参与 flex 分配 -->
    <TopBar class="shrink-0" v-model:viewMode="viewMode" v-model:viewDate="viewDate" @open-settings="showSettings = true" />

    <!-- 搜索 + 筛选 — shrink-0 不参与 flex 分配 -->
    <div class="shrink-0 px-[20px] pb-0">
      <div class="bg-white rounded-[12px] p-[16px]" style="box-shadow: var(--shadow-card)">
        <!-- 第一行：输入框 + 添加按钮 -->
        <div class="flex items-center gap-[12px]">
          <input
            v-model="newTask"
            type="text"
            placeholder="请输入任务，按回车添加"
            class="flex-1 h-[44px] px-[14px] text-[14px] bg-white rounded-[10px] border border-[#D8DBE5] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-placeholder)] outline-none focus:border-[var(--color-primary)] transition-colors"
            @keydown.enter="addTask"
          />
          <button
            class="flex items-center gap-[6px] h-[44px] px-[20px] bg-[var(--color-primary)] text-white text-[14px] font-semibold rounded-full hover:bg-[#3d6de0] transition-colors shrink-0"
            @click="addTask"
          >
            <span class="text-[16px] leading-none">+</span>
            <span>添加任务</span>
          </button>
        </div>

        <!-- 第二行：分类 ▼  |  优先级 ▼  |  截止时间 ▼ -->
        <div class="flex items-center gap-[10px] mt-[12px]">
          <!-- 分类选择 -->
          <div class="relative cat-dropdown shrink-0">
            <button
              class="flex items-center gap-[6px] h-[32px] pl-[8px] pr-[10px] border border-[#E0DDFB] rounded-[20px] text-[13px] text-[#444] hover:border-[var(--color-primary)] hover:bg-[#f5f5ff] transition-colors whitespace-nowrap bg-white"
              @click.stop="showCatDropdown = !showCatDropdown"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1" fill="#4b7bf5"/>
                <rect x="8" y="1" width="5" height="5" rx="1" fill="#4b7bf5" opacity="0.5"/>
                <rect x="1" y="8" width="5" height="5" rx="1" fill="#4b7bf5" opacity="0.5"/>
                <rect x="8" y="8" width="5" height="5" rx="1" fill="#4b7bf5" opacity="0.3"/>
              </svg>
              <span>{{ selectedCat?.name ?? '分类' }}</span>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2.5 3.5L5 6.5L7.5 3.5" stroke="#888" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <div v-if="showCatDropdown" class="absolute top-full left-0 mt-[4px] bg-white rounded-[12px] shadow-lg border border-[#eee] z-20 w-[min(max-content,240px)] overflow-hidden" @click.stop>
              <div class="py-[4px] max-h-[220px] overflow-y-auto">
                <div v-for="cat in tasksStore.categories" :key="cat.id"
                  class="group flex items-center gap-[8px] px-[12px] h-[36px] cursor-pointer hover:bg-[#f5f5ff] text-[13px] rounded-[6px] mx-[4px]"
                  :class="{ 'bg-[#f0f3ff]': selectedCategoryId === cat.id }"
                  @click="selectedCategoryId = cat.id; showCatDropdown = false"
                >
                  <span class="w-[10px] h-[10px] rounded-full shrink-0" :style="{ backgroundColor: cat.color }"></span>
                  <span class="flex-1 truncate">{{ cat.name }}</span>
                  <svg v-if="selectedCategoryId === cat.id" width="14" height="14" viewBox="0 0 14 14" fill="none" class="shrink-0">
                    <path d="M2.5 7L5.5 10L11.5 4" stroke="#4b7bf5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <button v-if="!cat.isSystem"
                    class="opacity-0 group-hover:opacity-100 shrink-0 p-[2px] rounded hover:bg-red-50 text-[#ccc] hover:text-red-500 transition-all ml-auto"
                    title="删除此分类"
                    @click.stop="confirmDeleteCategory(cat)"
                  >
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M3.5 3.5l6 6m0-6l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                    </svg>
                  </button>
                </div>
              </div>
              <div class="border-t border-[#eee] my-[4px] mx-[8px]"></div>
              <div class="px-[12px] pb-[10px] pt-[6px]">
                <div class="flex items-center gap-[6px]">
                  <input
                    v-model="newCatName"
                    type="text"
                    placeholder="新分类名称"
                    maxlength="10"
                    class="flex-1 min-w-[70px] h-[30px] px-[8px] text-[12px] border border-[#D8DBE5] rounded-[6px] outline-none focus:border-[var(--color-primary)] placeholder:text-[#bbb]"
                    @keydown.enter="handleAddCategory"
                  />
                  <button
                    class="h-[28px] px-[10px] bg-[var(--color-primary)] text-white text-[12px] font-medium rounded-[6px] hover:bg-[#3d6de0] transition-colors shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                    :disabled="!newCatName.trim()"
                    @click="handleAddCategory"
                  >添加</button>
                </div>
                <div class="flex items-center gap-[6px] mt-[8px] flex-wrap">
                  <span class="text-[11px] text-[#999] shrink-0 leading-none pt-[3px]">颜色</span>
                  <button
                    v-for="(c, idx) in presetColors"
                    :key="c"
                    class="w-[22px] h-[22px] rounded-full transition-all duration-150 shrink-0 relative"
                    :class="[newCatColor === c ? 'ring-2 ring-offset-1 scale-110' : 'hover:scale-115']"
                    :style="{ backgroundColor: c, ringColor: newCatColor === c ? c : undefined }"
                    @click.stop="newCatColor = c"
                  >
                    <svg v-if="newCatColor === c" class="absolute inset-0 m-auto w-[12px] h-[12px]" viewBox="0 0 12 12" fill="none">
                      <path d="M2.5 6l2.5 2.5L9.5 3.5" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 优先级选择 -->
          <div class="relative priority-dropdown shrink-0">
            <button
              class="flex items-center gap-[6px] h-[32px] pl-[8px] pr-[10px] border border-[#E0DDFB] rounded-[20px] text-[13px] text-[#444] hover:border-[var(--color-primary)] hover:bg-[#f5f5ff] transition-colors whitespace-nowrap bg-white"
              @click.stop="showPriorityDropdown = !showPriorityDropdown"
            >
              <span class="text-[14px] leading-none">{{ priorityLabel?.emoji ?? '🔹' }}</span>
              <span>{{ priorityLabel?.label ?? '优先级' }}</span>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2.5 3.5L5 6.5L7.5 3.5" stroke="#888" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <div v-if="showPriorityDropdown" class="absolute top-full left-0 mt-[4px] bg-white rounded-[10px] shadow-lg border border-[#eee] py-[4px] z-20 min-w-[100px]">
              <div v-for="p in priorities" :key="p.value"
                class="flex items-center gap-[8px] px-[12px] h-[36px] cursor-pointer hover:bg-[#f5f5ff] text-[13px] rounded-[6px] mx-[4px]"
                :class="{ 'bg-[#f0f3ff]': selectedPriority === p.value }"
                @click="selectedPriority = p.value; showPriorityDropdown = false"
              >
                <span>{{ p.emoji }}</span>
                <span>{{ p.label }}</span>
              </div>
            </div>
          </div>

          <!-- 截止时间选择 -->
          <div class="relative date-picker-wrap shrink-0">
            <button
              class="flex items-center gap-[6px] h-[32px] pl-[8px] pr-[10px] border rounded-[20px] text-[13px] transition-colors whitespace-nowrap bg-white"
              :class="selectedDateTime ? 'border-[var(--color-primary)] bg-[#f0f3ff] text-[var(--color-primary)]' : 'border-[#E0DDFB] text-[#444] hover:border-[var(--color-primary)] hover:bg-[#f5f5ff]'"
              @click.stop="showDatePicker = !showDatePicker"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="2" width="12" height="11" rx="1.5" stroke="currentColor" stroke-width="1.3" fill="none"/>
                <path d="M1 6h12" stroke="currentColor" stroke-width="1.3"/>
                <path d="M4 1v2.5M10 1v2.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
              </svg>
              <span>{{ selectedDateTime ? formatDisplayDate(selectedDateTime) : '截止时间' }}</span>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2.5 3.5L5 6.5L7.5 3.5" stroke="#888" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <div v-if="showDatePicker" class="absolute top-full left-0 mt-[4px] bg-white rounded-[10px] shadow-lg border border-[#D8DBE5] p-[12px] z-20" @click.stop>
              <input
                type="date"
                v-model="datePart"
                class="w-full h-[36px] px-[10px] text-[13px] border border-[#D8DBE5] rounded-[6px] mb-[8px] focus:border-[var(--color-primary)] outline-none"
              />
              <input
                type="time"
                v-model="timePart"
                class="w-full h-[36px] px-[10px] text-[13px] border border-[#D8DBE5] rounded-[6px] mb-[8px] focus:border-[var(--color-primary)] outline-none"
              />
              <div class="flex items-center gap-[6px]">
                <button class="flex-1 h-[32px] text-[13px] bg-[var(--color-primary)] text-white rounded-[6px] hover:bg-[#3d6de0]" @click="confirmDateTime">确定</button>
                <button class="flex-1 h-[32px] text-[13px] text-[#888] bg-[#f5f5f5] rounded-[6px] hover:bg-[#eee]" @click="clearDateTime">清除</button>
              </div>
            </div>
          </div>

          <!-- 搜索框 — flex-1 填满剩余空间 -->
          <div class="relative flex-1 min-w-0">
            <input
              ref="searchInputRef"
              v-model="searchKeyword"
              type="text"
              placeholder="搜索任务..."
              class="w-full h-[32px] pl-[32px] pr-[28px] text-[13px] border border-[#E0DDFB] rounded-[20px] outline-none focus:border-[var(--color-primary)] bg-white transition-colors placeholder:text-[#bbb]"
            />
            <svg class="absolute left-[10px] top-1/2 -translate-y-1/2 pointer-events-none" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="6" cy="6" r="4.5" stroke="#aaa" stroke-width="1.3"/>
              <path d="M9.5 9.5L12.5 12.5" stroke="#aaa" stroke-width="1.3" stroke-linecap="round"/>
            </svg>
            <button v-if="searchKeyword" class="absolute right-[6px] top-1/2 -translate-y-1/2 w-[18px] h-[18px] flex items-center justify-center rounded-full hover:bg-[#f0f0f5] transition-colors" @click="searchKeyword = ''">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 2l6 6M8 2l-6 6" stroke="#aaa" stroke-width="1.3" stroke-linecap="round"/>
              </svg>
            </button>
          </div>

          <!-- 排序模式切换器 -->
          <div class="flex items-center gap-[2px] bg-[#f0f0f5] rounded-[20px] p-[2px] shrink-0">
            <button
              v-for="m in sortModes"
              :key="m.value"
              class="h-[28px] px-[10px] text-[12px] rounded-[18px] transition-all whitespace-nowrap"
              :class="sortMode === m.value
                ? 'bg-white text-[var(--color-primary)] font-medium'
                : 'text-[#888] hover:text-[#555]'"
              @click="sortMode = m.value"
            >{{ m.label }}</button>
          </div>

          <!-- 批量操作按钮 -->
          <button
            class="h-[28px] px-[10px] text-[12px] rounded-[18px] transition-all whitespace-nowrap shrink-0 border"
            :class="batchMode
              ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
              : 'border-[#E0DDFB] text-[#666] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'"
            @click="batchMode ? exitBatchMode() : (batchMode = true)"
          >{{ batchMode ? '退出批量' : '批量操作' }}</button>
        </div>
      </div>
    </div>

    <!-- 任务列表分组 — flex:1 填满剩余空间，overflow-y:auto 超出滚动 -->
    <div class="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-[20px] py-[12px]" style="flex-basis: 0;">
      <div class="flex flex-col gap-[10px]">

      <div v-if="tasksStore.loading" class="flex items-center justify-center py-[40px]">
        <div class="text-[14px] text-[var(--color-text-muted)]">加载中...</div>
      </div>

      <div v-else-if="groupedTasks.length === 0" class="flex flex-col items-center justify-center py-[60px]">
        <div class="text-[48px] mb-[16px]">{{ searchKeyword ? '🔍' : '📝' }}</div>
        <p class="text-[14px] text-[var(--color-text-muted)]">{{ searchKeyword ? '没有找到匹配的任务' : '暂无任务，添加一个吧~' }}</p>
      </div>

      <TaskGroup
        v-for="group in groupedTasks"
        :key="group.category.id"
        :category="group.category.name"
        :title="group.category.name"
        :count="group.tasks.length"
        :tasks="group.tasks"
        :header-bg="getHeaderBg(group.category.color)"
        :title-color="group.category.color"
        :highlight-keyword="searchKeyword.trim()"
        :sort-mode="sortMode"
        :categories="tasksStore.categories"
        :batch-mode="batchMode"
        :selected-ids="selectedIds"
        @toggle="toggleTask"
        @delete="deleteTask"
        @pin="pinTask"
        @edit="editTask"
        @add-subtask="handleAddSubtask"
        @toggle-subtask="handleToggleSubtask"
        @delete-subtask="handleDeleteSubtask"
        @toggle-select="toggleSelect"
        @reorder="handleReorder"
      >
        <template #icon>
          <div class="w-[20px] h-[20px] rounded-full" :style="{ backgroundColor: group.category.color }"></div>
        </template>
      </TaskGroup>

      <p v-if="groupedTasks.length > 0" class="text-center text-[13px] text-[var(--color-text-placeholder)] py-[8px] pb-[4px] shrink-0">已经到底啦 ~</p>

      </div>
    </div>

    <!-- 批量操作浮动栏 -->
    <Transition name="batch-bar">
      <div v-if="batchMode && selectedIds.length > 0" class="shrink-0 flex items-center justify-between px-[20px] h-[52px] bg-white border-t border-[#E0DDFB]" style="box-shadow: 0 -2px 8px rgba(0,0,0,0.06)">
        <div class="flex items-center gap-[8px]">
          <span class="text-[13px] text-[var(--color-text-muted)]">已选择 <span class="text-[var(--color-primary)] font-semibold">{{ selectedIds.length }}</span> 个任务</span>
          <button class="text-[12px] text-[#999] hover:text-[var(--color-primary)]" @click="selectedIds = []">取消选择</button>
        </div>
        <div class="flex items-center gap-[8px]">
          <button class="h-[32px] px-[12px] text-[13px] text-[#555] bg-[#f0f3ff] rounded-[8px] hover:bg-[#e0e8ff] transition-colors" @click="batchComplete">完成</button>
          <div class="relative batch-cat-dropdown">
            <button class="h-[32px] px-[12px] text-[13px] text-[#555] bg-[#f0f3ff] rounded-[8px] hover:bg-[#e0e8ff] transition-colors" @click.stop="showBatchCatDropdown = !showBatchCatDropdown">移动分类 ▾</button>
            <div v-if="showBatchCatDropdown" class="absolute bottom-full right-0 mb-[4px] bg-white rounded-[10px] shadow-lg border border-[#eee] py-[4px] z-20 min-w-[120px]" @click.stop>
              <div v-for="cat in tasksStore.categories" :key="cat.id"
                class="flex items-center gap-[8px] px-[12px] h-[32px] cursor-pointer hover:bg-[#f5f5ff] text-[13px] rounded-[6px] mx-[4px]"
                @click="batchMoveCategory(cat.id); showBatchCatDropdown = false"
              >
                <span class="w-[8px] h-[8px] rounded-full" :style="{ backgroundColor: cat.color }"></span>
                <span>{{ cat.name }}</span>
              </div>
            </div>
          </div>
          <button class="h-[32px] px-[12px] text-[13px] text-[#e57373] bg-[#fff0f0] rounded-[8px] hover:bg-[#ffe0e0] transition-colors" @click="batchDeleteAction">删除</button>
        </div>
      </div>
    </Transition>

    <!-- 设置弹窗 -->
    <SettingsDialog v-if="showSettings" @close="showSettings = false" />
  </main>
</template>

<style scoped>
/* 任务列表滚动区 — 超细滚动条 */
main > div:last-of-type::-webkit-scrollbar { width: 4px; }
main > div:last-of-type::-webkit-scrollbar-track { background: transparent; }
main > div:last-of-type::-webkit-scrollbar-thumb { background: #d0d0e0; border-radius: 10px; }
main > div:last-of-type::-webkit-scrollbar-thumb:hover { background: #bbb; }

/* 批量操作栏过渡 */
.batch-bar-enter-active,
.batch-bar-leave-active {
  transition: all 0.25s ease;
}
.batch-bar-enter-from,
.batch-bar-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
</style>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import TopBar from './TopBar.vue'
import TaskGroup from './TaskGroup.vue'
import SettingsDialog from './SettingsDialog.vue'
import { useTasksStore } from '../stores/tasks'
import { tasksApi } from '../api/tasks'
import { confirm, showToast } from '../composables/useDialog'
import { searchFocusTrigger } from '../composables/useSearchFocus'

const tasksStore = useTasksStore()

const newTask = ref('')
const selectedCategoryId = ref<number | null>(null)

// 搜索
const searchKeyword = ref('')
const searchInputRef = ref<HTMLInputElement>()

// 创建时选择的优先级 0=低 1=中 2=高 (与后端 Int 一致)
function readSettings() {
  const stored = localStorage.getItem('paipai_settings')
  if (stored) { try { return JSON.parse(stored) } catch {} }
  return { defaultPriority: 0, defaultSortMode: 'default', accentColor: '#4b7bf5', defaultDueTime: 'today18' }
}
const appSettings = readSettings()
const selectedPriority = ref(appSettings.defaultPriority)

/** 默认截止时间：根据设置生成 */
function defaultDateTime(): string {
  const now = new Date()
  const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
  const setting = appSettings.defaultDueTime
  if (setting === 'tomorrow09') {
    const tom = new Date(now)
    tom.setDate(tom.getDate() + 1)
    return `${fmt(tom)}T09:00:00`
  } else if (setting === 'none') {
    return ''
  }
  // 默认 today18
  return `${fmt(now)}T18:00:00`
}
const selectedDateTime = ref(defaultDateTime())

// 视图模式：全部 / 今日 / 选择日期
type ViewMode = 'all' | 'today' | 'date'
const viewMode = ref<ViewMode>('all')
const viewDate = ref(todayDateString())

// 排序模式：默认 / 优先级 / 截止时间 / 手动
type SortMode = 'default' | 'priority' | 'dueDate' | 'manual'
const sortMode = ref<SortMode>('default')

const sortModes: { value: SortMode; label: string }[] = [
  { value: 'default', label: '默认' },
  { value: 'priority', label: '优先级' },
  { value: 'dueDate', label: '截止' },
  { value: 'manual', label: '手动' },
]

function todayDateString(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`
}

// 下拉菜单状态
const showCatDropdown = ref(false)
const showPriorityDropdown = ref(false)
const showDatePicker = ref(false)

// 新增分类
const newCatName = ref('')
const newCatColor = ref('#4b7bf5')

// 预设颜色
const presetColors = [
  '#4b7bf5', '#e53e3e', '#e67e22', '#38a169', '#805ad5',
  '#d69e2e', '#319795', '#e91e8c', '#666666', '#00b4d8',
]

// 日期拆分编辑
const datePart = ref('')
const timePart = ref('')

// 优先级选项
const priorities = [
  { value: 0, label: '低', emoji: '🔹' },
  { value: 1, label: '中', emoji: '🔶' },
  { value: 2, label: '高', emoji: '🔥' },
]

// 当前选中分类
const selectedCat = computed(() => {
  const id = selectedCategoryId.value ?? tasksStore.categories[0]?.id
  return tasksStore.categories.find(c => c.id === id) ?? null
})

// 当前优先级标签
const priorityLabel = computed(() => priorities.find(p => p.value === selectedPriority.value))

// ===== 日期格式化 =====

function formatDisplayDate(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso

  const now = new Date()
  const isToday = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
  const tom = new Date(now)
  tom.setDate(tom.getDate() + 1)
  const isTomorrow = d.getFullYear() === tom.getFullYear() && d.getMonth() === tom.getMonth() && d.getDate() === tom.getDate()

  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const timeStr = `${hh}:${mm}`

  if (isToday) return `今天 ${timeStr}`
  if (isTomorrow) return `明天 ${timeStr}`
  return `${d.getMonth()+1}月${d.getDate()}日 ${timeStr}`
}

function formatDateForTask(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ''

  const now = new Date()
  const isToday = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
  const tom = new Date(now)
  tom.setDate(tom.getDate() + 1)
  const isTomorrow = d.getFullYear() === tom.getFullYear() && d.getMonth() === tom.getMonth() && d.getDate() === tom.getDate()

  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const timeStr = `${hh}:${mm}`

  if (isToday) return `今天 ${timeStr}`
  if (isTomorrow) return `明天 ${timeStr}`
  if (d.getFullYear() === now.getFullYear()) return `${d.getMonth()+1}/${d.getDate()} ${timeStr}`
  return `${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()} ${timeStr}`
}

// ===== 分组逻辑（支持视图筛选 + 搜索） =====
const groupedTasks = computed(() => {
  let tasks = tasksStore.tasks

  // 日期筛选
  if (viewMode.value === 'today') {
    const today = todayDateString()
    tasks = tasks.filter(t => t.dueDate && t.dueDate.startsWith(today))
  } else if (viewMode.value === 'date') {
    const d = viewDate.value
    tasks = tasks.filter(t => t.dueDate && t.dueDate.startsWith(d))
  }

  // 搜索筛选：匹配任务文本或子任务文本
  const kw = searchKeyword.value.trim().toLowerCase()
  if (kw) {
    tasks = tasks.filter(t => {
      if (t.text.toLowerCase().includes(kw)) return true
      if (t.subtasks && t.subtasks.some(s => s.text.toLowerCase().includes(kw))) return true
      return false
    })
  }

  const groups: { category: any; tasks: any[] }[] = []

  for (const cat of tasksStore.categories) {
    const catTasks = tasks
      .filter(t => t.categoryId === cat.id)
      .map(t => {
        const isOverdue = !t.done && t.dueDate ? new Date(t.dueDate).getTime() < Date.now() : false
        return {
          id: t.id,
          text: t.text,
          done: t.done,
          date: t.dueDate ? formatDateForTask(t.dueDate) : '',
          priority: t.priority >= 2 ? 'high' : t.priority >= 1 ? 'mid' : 'low',
          priorityValue: t.priority,
          dueDateRaw: t.dueDate,
          isOverdue,
          isPinned: !!t.isPinned,
          sortOrder: t.sortOrder,
          createdAt: t.createdAt,
          categoryId: t.categoryId,
          subtasks: t.subtasks || [],
        }
      })

    // 全部视图且无搜索时显示所有分类（包括空的），否则只显示有任务的分类
    if ((viewMode.value === 'all' && !kw) || catTasks.length > 0) {
      groups.push({ category: cat, tasks: catTasks })
    }
  }

  return groups
})

// 分类颜色 → 淡背景色
function getHeaderBg(color: string): string {
  return color + '22'
}

// ===== 日期选择器操作 =====

function initDatePicker() {
  const val = selectedDateTime.value
  if (!val) {
    datePart.value = ''
    timePart.value = ''
    return
  }
  const d = new Date(val)
  if (isNaN(d.getTime())) return
  datePart.value = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
  timePart.value = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

function confirmDateTime() {
  if (!datePart.value || !timePart.value) return
  selectedDateTime.value = `${datePart.value}T${timePart.value}:00`
  showDatePicker.value = false
}

function clearDateTime() {
  selectedDateTime.value = defaultDateTime()
  showDatePicker.value = false
}

// 监听 showDatePicker 变化来初始化值
watch(showDatePicker, (val) => {
  if (val) initDatePicker()
})

// 侧边栏点"搜索"时聚焦搜索框
watch(searchFocusTrigger, () => {
  nextTick(() => {
    searchInputRef.value?.focus()
  })
})

// ===== 添加任务 =====
async function addTask() {
  const text = newTask.value.trim()
  if (!text) return
  const catId = selectedCategoryId.value ?? tasksStore.categories[0]?.id
  if (!catId) return
  try {
    await tasksStore.addTask(text, catId, selectedPriority.value, selectedDateTime.value || null)
    newTask.value = ''
    selectedPriority.value = 0
  } catch (e) {
    console.error('添加任务失败', e)
  }
}

// ===== 分类管理 =====
async function handleAddCategory() {
  const name = newCatName.value.trim()
  if (!name) return
  try {
    await tasksStore.createCategory(name, newCatColor.value)
    newCatName.value = ''
    showToast('分类已添加', 'success')
  } catch (e: any) {
    showToast(e.response?.data?.message || '添加分类失败')
  }
}

async function confirmDeleteCategory(cat: any) {
  const taskCount = tasksStore.tasks.filter(t => t.categoryId === cat.id).length
  const message = taskCount > 0
    ? `该分类下有 ${taskCount} 个任务，将一并删除。`
    : `确定删除「${cat.name}」吗？`
  const ok = await confirm({
    title: `删除「${cat.name}」`,
    message,
    confirmText: '删除',
    type: 'danger',
  })
  if (!ok) return
  try {
    await tasksStore.deleteCategory(cat.id)
    if (selectedCategoryId.value === cat.id) selectedCategoryId.value = null
    showToast('分类已删除', 'success')
  } catch (e: any) {
    showToast(e.response?.data?.message || '删除分类失败')
  }
}

// 点击外部关闭下拉
function handleClickOutside(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (!target.closest('.cat-dropdown')) showCatDropdown.value = false
  if (!target.closest('.priority-dropdown')) showPriorityDropdown.value = false
  if (!target.closest('.date-picker-wrap')) showDatePicker.value = false
}

// ===== 任务操作 =====
async function toggleTask(id: number) {
  try { await tasksStore.toggleTask(id) } catch (e) { console.error('切换任务状态失败', e) }
}
async function deleteTask(id: number) {
  try { await tasksStore.deleteTask(id) } catch (e) { console.error('删除任务失败', e) }
}
async function pinTask(id: number) {
  try { await tasksStore.pinTask(id) } catch (e) { console.error('置顶失败', e) }
}
async function editTask(id: number, data: { text: string; priority: number; dueDate: string | null; categoryId: number }) {
  try {
    await tasksStore.updateTask(id, data)
    // 如果分类变了，需要重新加载以让任务出现在正确的分组中
    if (data.categoryId) {
      await tasksStore.fetchAll()
    }
  } catch (e) { console.error('编辑任务失败', e) }
}
async function handleAddSubtask(taskId: number, text: string) {
  try { await tasksStore.addSubtask(taskId, text) } catch (e) { console.error('添加子任务失败', e) }
}
async function handleToggleSubtask(taskId: number, subId: number) {
  try { await tasksStore.toggleSubtask(taskId, subId) } catch (e) { console.error('切换子任务状态失败', e) }
}
async function handleDeleteSubtask(taskId: number, subId: number) {
  try { await tasksStore.deleteSubtask(taskId, subId) } catch (e) { console.error('删除子任务失败', e) }
}

// ===== 本地持久化 =====
function readSetting<T>(key: string, defaultValue: T): T {
  const stored = localStorage.getItem(`paipai_${key}`)
  if (stored) { try { return JSON.parse(stored) } catch { return defaultValue } }
  return defaultValue
}
function persistSetting(key: string, value: any) {
  localStorage.setItem(`paipai_${key}`, JSON.stringify(value))
}

// 初始化时从 localStorage 读取
viewMode.value = readSetting<ViewMode>('viewMode', 'all')
viewDate.value = readSetting<string>('viewDate', todayDateString())
sortMode.value = readSetting<SortMode>('sortMode', 'default')

// 监听变化并持久化
watch(viewMode, (v) => persistSetting('viewMode', v))
watch(viewDate, (v) => persistSetting('viewDate', v))
watch(sortMode, (v) => persistSetting('sortMode', v))

// ===== 批量操作 =====
const batchMode = ref(false)
const selectedIds = ref<number[]>([])

function toggleSelect(id: number) {
  const idx = selectedIds.value.indexOf(id)
  if (idx >= 0) {
    selectedIds.value.splice(idx, 1)
  } else {
    selectedIds.value.push(id)
  }
}

function exitBatchMode() {
  batchMode.value = false
  selectedIds.value = []
}

async function batchComplete() {
  if (selectedIds.value.length === 0) return
  try {
    await tasksApi.batchUpdate(selectedIds.value, { done: true })
    await tasksStore.fetchAll()
    showToast(`已完成 ${selectedIds.value.length} 个任务`, 'success')
    exitBatchMode()
  } catch (e) { console.error('批量完成失败', e) }
}

async function batchDeleteAction() {
  if (selectedIds.value.length === 0) return
  const ok = await confirm({
    title: '批量删除',
    message: `确定将 ${selectedIds.value.length} 个任务移入回收箱？`,
    confirmText: '删除',
    type: 'danger',
  })
  if (!ok) return
  try {
    await tasksApi.batchDelete(selectedIds.value)
    await tasksStore.fetchAll()
    showToast(`已删除 ${selectedIds.value.length} 个任务`, 'success')
    exitBatchMode()
  } catch (e) { console.error('批量删除失败', e) }
}

async function batchMoveCategory(catId: number) {
  if (selectedIds.value.length === 0) return
  try {
    await tasksApi.batchUpdate(selectedIds.value, { categoryId: catId })
    await tasksStore.fetchAll()
    showToast(`已移动 ${selectedIds.value.length} 个任务`, 'success')
    exitBatchMode()
  } catch (e) { console.error('批量移动失败', e) }
}

// ===== 拖拽排序 =====
async function handleReorder(taskId: number, targetId: number) {
  // 找到任务在 store 中的位置
  const tasks = tasksStore.tasks
  const fromIdx = tasks.findIndex(t => t.id === taskId)
  const toIdx = tasks.findIndex(t => t.id === targetId)
  if (fromIdx < 0 || toIdx < 0) return

  // 同分类才能重排
  if (tasks[fromIdx].categoryId !== tasks[toIdx].categoryId) {
    showToast('只能在同一分类内拖拽排序', 'error')
    return
  }

  // 重新排列 sortOrder
  const catId = tasks[fromIdx].categoryId
  const catTasks = tasks.filter(t => t.categoryId === catId).sort((a, b) => a.sortOrder - b.sortOrder)
  const fromCat = catTasks.findIndex(t => t.id === taskId)
  const toCat = catTasks.findIndex(t => t.id === targetId)
  if (fromCat < 0 || toCat < 0) return

  const [moved] = catTasks.splice(fromCat, 1)
  catTasks.splice(toCat, 0, moved)

  // 更新本地 sortOrder
  const items = catTasks.map((t, i) => ({ id: t.id, sortOrder: i }))
  for (const item of items) {
    const t = tasks.find(t => t.id === item.id)
    if (t) t.sortOrder = item.sortOrder
  }

  // 发送到后端
  try {
    await tasksApi.reorder(items)
  } catch (e) {
    console.error('排序失败', e)
    await tasksStore.fetchAll()
  }
}

// ===== 设置弹窗 =====
const showSettings = ref(false)
const showBatchCatDropdown = ref(false)

onMounted(() => {
  tasksStore.fetchAll()
  document.addEventListener('click', handleClickOutside)
})
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
