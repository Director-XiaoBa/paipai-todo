<template>
  <!-- 任务分组卡片 -->
  <div class="bg-white rounded-[12px] overflow-hidden flex flex-col" style="box-shadow: var(--shadow-card)">

    <!-- 分组标题行 -->
    <div
      class="flex items-center justify-between h-[44px] px-[16px] cursor-pointer shrink-0"
      :style="{ backgroundColor: headerBg }"
      @click="collapsed = !collapsed"
    >
      <!-- 左侧：图标 + 标题 -->
      <div class="flex items-center gap-[8px]">
        <slot name="icon" />
        <span class="text-[15px] font-semibold" :style="{ color: titleColor }">{{ title }}</span>
      </div>

      <!-- 右侧：数量 + 折叠箭头 -->
      <div class="flex items-center gap-[10px]">
        <span class="text-[14px] text-[var(--color-text-disabled)]">{{ count }}</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"
             class="transition-transform duration-200"
             :class="collapsed ? 'rotate-180' : 'rotate-0'">
          <path d="M4 6l4-4 4 4" stroke="#999" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>

    <!-- 任务条目列表 — 由父容器统一滚动，此处不限制高度 -->
    <div v-if="!collapsed" class="custom-scrollbar">
      <div
        v-for="(task, idx) in sortedTasks"
        :key="task.id"
      >
        <!-- ===== 编辑模式行 ===== -->
        <div v-if="editingTaskId === task.id" class="px-[16px] py-[10px] bg-[#f8f9ff] border-b border-[var(--color-border-light)]">
          <!-- Row 1: 文本 + 保存/取消 -->
          <div class="flex items-center gap-[8px]">
            <input
              ref="editInputRef"
              v-model="editText"
              type="text"
              class="flex-1 h-[34px] px-[10px] text-[14px] bg-white border border-[var(--color-primary)] rounded-[6px] outline-none text-[var(--color-text-primary)]"
              @keydown.enter="saveEdit(task.id)"
              @keydown.escape="cancelEdit"
            />
            <button class="h-[30px] px-[10px] text-[13px] bg-[var(--color-primary)] text-white rounded-[6px] hover:bg-[#3d6de0]" @click="saveEdit(task.id)">保存</button>
            <button class="h-[30px] px-[10px] text-[13px] text-[#999] hover:bg-gray-100 rounded-[6px]" @click="cancelEdit">取消</button>
          </div>
          <!-- Row 2: 优先级 + 截止时间 + 分类 -->
          <div class="flex items-center gap-[8px] mt-[8px] flex-wrap">
            <!-- 优先级 -->
            <div class="flex items-center gap-[2px] bg-white rounded-[6px] border border-[#E0DDFB] p-[2px]">
              <button
                v-for="p in editPriorities"
                :key="p.value"
                class="h-[26px] px-[8px] text-[12px] rounded-[4px] transition-all whitespace-nowrap"
                :class="editPriority === p.value ? 'bg-[var(--color-primary)] text-white font-medium' : 'text-[#666] hover:bg-[#f0f0f5]'"
                @click="editPriority = p.value"
              >{{ p.emoji }} {{ p.label }}</button>
            </div>
            <!-- 截止时间 -->
            <div class="flex items-center gap-[4px]">
              <input
                type="date"
                v-model="editDueDate"
                class="h-[28px] px-[6px] text-[12px] border border-[#E0DDFB] rounded-[6px] outline-none focus:border-[var(--color-primary)] bg-white"
              />
              <input
                type="time"
                v-model="editDueTime"
                class="h-[28px] px-[6px] text-[12px] border border-[#E0DDFB] rounded-[6px] outline-none focus:border-[var(--color-primary)] bg-white"
              />
              <button v-if="editDueDate" class="h-[28px] px-[6px] text-[12px] text-[#999] hover:text-red-500" @click="editDueDate = ''; editDueTime = ''">清除</button>
            </div>
            <!-- 分类 -->
            <select
              v-if="props.categories && props.categories.length > 0"
              v-model="editCategoryId"
              class="h-[28px] px-[6px] text-[12px] border border-[#E0DDFB] rounded-[6px] outline-none focus:border-[var(--color-primary)] bg-white cursor-pointer"
            >
              <option v-for="cat in props.categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
            </select>
          </div>
        </div>

        <!-- ===== 正常任务行 ===== -->
        <div v-else
          class="flex items-center justify-between min-h-[48px] px-[16px] cursor-pointer transition-colors"
          :class="[
            idx < sortedTasks.length - 1 ? 'border-b border-[var(--color-border-light)]' : '',
            hoverBgClass(task),
          ]"
          :draggable="sortMode === 'manual' && !props.batchMode"
          @click="onTaskClick(task)"
          @dragstart="onDragStart(task, $event)"
          @dragover="onDragOver(task, $event)"
          @drop="onDrop(task, $event)"
          @dragend="onDragEnd"
          @dragleave="dragOverId = null"
        >
          <!-- 左侧：批量选择框 + 拖拽手柄 + 置顶标记 + 复选框 + 文字 + 子任务数量 -->
          <div class="flex items-center gap-[12px] flex-1 min-w-0">
            <!-- 批量选择 checkbox -->
            <div v-if="props.batchMode"
              class="w-[18px] h-[18px] rounded-[4px] border-[1.5px] flex items-center justify-center shrink-0 transition-colors"
              :class="isSelected(task.id) ? 'border-[var(--color-primary)] bg-[var(--color-primary)]' : 'border-[#ccc] bg-transparent'"
              @click.stop="$emit('toggleSelect', task.id)"
            >
              <svg v-if="isSelected(task.id)" width="10" height="8" viewBox="0 0 10 8" fill="none">
                <path d="M1 4L3.5 6.5L9 1" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <!-- 拖拽手柄（手动排序模式） -->
            <svg v-if="sortMode === 'manual' && !props.batchMode" width="12" height="12" viewBox="0 0 12 12" fill="none" class="shrink-0 cursor-grab text-[#ccc] hover:text-[#888]">
              <circle cx="4" cy="3" r="1" fill="currentColor"/><circle cx="8" cy="3" r="1" fill="currentColor"/>
              <circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="8" cy="6" r="1" fill="currentColor"/>
              <circle cx="4" cy="9" r="1" fill="currentColor"/><circle cx="8" cy="9" r="1" fill="currentColor"/>
            </svg>
            <!-- 置顶标记 -->
            <svg v-if="task.isPinned" width="14" height="14" viewBox="0 0 14 14" fill="none" class="shrink-0 text-[var(--color-primary)]">
              <path d="M7 1L7.5 4.5H11L8.2 6.5L9.3 10L7 8L4.7 10L5.8 6.5L3 4.5H6.5L7 1z" fill="currentColor"/>
              <path d="M5 10v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2" stroke="currentColor" stroke-width="1.2" fill="none"/>
            </svg>
            <div v-else-if="!props.batchMode && sortMode !== 'manual'" class="w-[14px] shrink-0"></div>

            <!-- 圆形复选框 -->
            <div v-if="!props.batchMode" class="w-[20px] h-[20px] rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-colors"
                 :class="task.done ? 'border-[var(--color-primary)] bg-[var(--color-primary)]' : 'border-[#ccc] bg-transparent'">
              <svg v-if="task.done" width="10" height="8" viewBox="0 0 10 8" fill="none">
                <path d="M1 4L3.5 6.5L9 1" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <!-- 任务文字（可点击编辑，搜索关键词高亮） -->
            <span class="text-[14px] leading-none truncate cursor-text hover:text-[var(--color-primary)] transition-colors"
                  :class="task.done ? 'line-through text-[var(--color-text-muted)]' : 'text-[var(--color-text-primary)]'"
                  @click.stop="startEdit(task)"
            ><template v-for="(seg, i) in splitHighlight(task.text, props.highlightKeyword || '')" :key="i"><span v-if="seg.highlight" class="bg-[#fff3cd] text-[#856404] rounded-[2px] px-[1px]">{{ seg.text }}</span><span v-else>{{ seg.text }}</span></template></span>
            <!-- 子任务数量标记 -->
            <span v-if="task.subtasks && task.subtasks.length > 0"
                  class="text-[11px] text-[var(--color-text-muted)] bg-[#f0f0f5] px-[6px] py-[2px] rounded-full shrink-0">
              {{ doneSubtasks(task.subtasks) }}/{{ task.subtasks.length }}
            </span>
          </div>

          <!-- 右侧：日期 + 优先级 + 操作按钮组 -->
          <div class="flex items-center gap-[6px] shrink-0">
            <span v-if="task.date" class="text-[12px]" :class="task.isOverdue ? 'text-red-500 font-medium' : 'text-[var(--color-text-disabled)]'">{{ task.date }}</span>
            <div class="flex items-center gap-[4px]">
              <div class="w-[8px] h-[8px] rounded-full shrink-0"
                   :class="{
                     'bg-[var(--color-priority-high)]': task.priority === 'high',
                     'bg-[var(--color-priority-mid)]': task.priority === 'mid',
                     'bg-[var(--color-priority-low)]': task.priority === 'low',
                   }">
              </div>
              <span class="text-[12px] text-[var(--color-text-secondary)]">
                {{ task.priority === 'high' ? '高' : task.priority === 'mid' ? '中' : '低' }}
              </span>
            </div>
            <!-- 置顶/取消置顶 -->
            <button
              class="w-[24px] h-[24px] flex items-center justify-center rounded-[6px] transition-colors"
              :class="task.isPinned ? 'text-[var(--color-primary)] bg-blue-50 hover:bg-blue-100' : 'text-[#ccc] hover:text-[var(--color-primary)] hover:bg-blue-50'"
              @click.stop="$emit('pin', task.id)"
              :title="task.isPinned ? '取消置顶' : '置顶'"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 0.5L7.4 3.5H10.5L8 5.3L8.9 8.2L7 6.5L5.1 8.2L6 5.3L3.5 3.5H6.6L7 0.5z" :fill="task.isPinned ? 'currentColor' : '#ccc'" stroke="currentColor" stroke-width="0.8"/>
                <path d="M5 8v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V8" stroke="currentColor" stroke-width="1" fill="none"/>
              </svg>
            </button>
            <!-- 展开/收起子任务 -->
            <button
              v-if="task.subtasks && task.subtasks.length > 0"
              class="w-[24px] h-[24px] flex items-center justify-center rounded-[6px] hover:bg-blue-50 text-[#999] hover:text-[var(--color-primary)] transition-colors"
              @click.stop="toggleExpand(task.id)"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                   class="transition-transform duration-200"
                   :class="expandedTaskId === task.id ? 'rotate-180' : ''">
                <path d="M3 5l4 4 4-4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <!-- 添加子任务 -->
            <button
              class="w-[24px] h-[24px] flex items-center justify-center rounded-[6px] hover:bg-blue-50 text-[#ccc] hover:text-[var(--color-primary)] transition-colors"
              @click.stop="toggleExpand(task.id)"
              title="添加子任务"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 2v10M2 7h10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
              </svg>
            </button>
            <!-- 删除 -->
            <button
              class="w-[24px] h-[24px] flex items-center justify-center rounded-[6px] hover:bg-red-50 text-[#ccc] hover:text-red-500 transition-colors"
              @click.stop="$emit('delete', task.id)"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2.5 4h9M5.5 4V2.5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1V4M3 4l.5 7.5a1 1 0 0 0 1 .5h5a1 1 0 0 0 1-.5L11 4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- 子任务展开区域 -->
        <div v-if="expandedTaskId === task.id" class="bg-[#fafbff] border-b border-[var(--color-border-light)]">
          <!-- 进度条 -->
          <div v-if="task.subtasks && task.subtasks.length > 0" class="px-[48px] pt-[8px]">
            <div class="flex items-center gap-[8px]">
              <div class="flex-1 h-[4px] bg-[#e8ebfd] rounded-full overflow-hidden">
                <div class="h-full bg-[var(--color-primary)] rounded-full transition-all duration-300"
                     :style="{ width: subtaskProgress(task.subtasks) + '%' }"></div>
              </div>
              <span class="text-[11px] text-[var(--color-text-muted)] shrink-0">
                {{ doneSubtasks(task.subtasks) }}/{{ task.subtasks.length }}
              </span>
            </div>
          </div>
          <!-- 子任务列表 -->
          <div
            v-for="sub in task.subtasks"
            :key="sub.id"
            class="flex items-center justify-between min-h-[36px] px-[48px] cursor-pointer hover:bg-[#f0f3ff]"
            @click="$emit('toggleSubtask', task.id, sub.id)"
          >
            <div class="flex items-center gap-[8px] flex-1 min-w-0">
              <div class="w-[16px] h-[16px] rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-colors"
                   :class="sub.done ? 'border-[var(--color-primary)] bg-[var(--color-primary)]' : 'border-[#ccc] bg-transparent'">
                <svg v-if="sub.done" width="8" height="6" viewBox="0 0 8 6" fill="none">
                  <path d="M1 3L3 5L7 1" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span class="text-[13px] leading-none truncate"
                    :class="sub.done ? 'line-through text-[var(--color-text-muted)]' : 'text-[var(--color-text-primary)]'">
                <template v-for="(seg, i) in splitHighlight(sub.text, props.highlightKeyword || '')" :key="i">
                  <span v-if="seg.highlight" class="bg-[#fff3cd] text-[#856404] rounded-[2px] px-[1px]">{{ seg.text }}</span>
                  <span v-else>{{ seg.text }}</span>
                </template>
              </span>
            </div>
            <button
              class="w-[20px] h-[20px] flex items-center justify-center rounded-[4px] hover:bg-red-50 text-[#ccc] hover:text-red-500 transition-colors shrink-0"
              @click.stop="$emit('deleteSubtask', task.id, sub.id)"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2 3h8M4.5 3V2a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1M2.5 3l.4 6.5a1 1 0 0 0 1 .5h4.2a1 1 0 0 0 1-.5L9.5 3" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
          <!-- 添加子任务输入框 -->
          <div class="flex items-center gap-[8px] px-[48px] py-[8px]">
            <div class="w-[16px] h-[16px] rounded-full border-[1.5px] border-[#ddd] flex items-center justify-center shrink-0">
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                <path d="M4 1v6M1 4h6" stroke="#bbb" stroke-width="1.2" stroke-linecap="round"/>
              </svg>
            </div>
            <input
              v-model="subtaskInputs[task.id]"
              type="text"
              placeholder="添加子任务，回车确认"
              class="flex-1 h-[28px] text-[13px] bg-transparent border-none outline-none text-[var(--color-text-primary)] placeholder:text-[var(--color-text-placeholder)]"
              @keydown.enter="onAddSubtask(task.id)"
              @click.stop
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick } from 'vue'

interface Subtask {
  id: number
  text: string
  done: boolean
}

interface Task {
  id: number
  text: string
  done: boolean
  date: string
  priority: 'high' | 'mid' | 'low'
  priorityValue: number
  dueDateRaw: string | null
  isOverdue: boolean
  isPinned?: boolean
  sortOrder: number
  createdAt: string
  categoryId: number
  subtasks?: Subtask[]
}

type SortMode = 'default' | 'priority' | 'dueDate' | 'manual'

const props = defineProps<{
  category: string
  title: string
  count: number
  tasks: Task[]
  headerBg: string
  titleColor: string
  highlightKeyword?: string
  sortMode?: SortMode
  categories?: { id: number; name: string; color: string }[]
  batchMode?: boolean
  selectedIds?: number[]
}>()

const emit = defineEmits<{
  toggle: [id: number]
  delete: [id: number]
  pin: [id: number]
  edit: [id: number, data: { text: string; priority: number; dueDate: string | null; categoryId: number }]
  addSubtask: [taskId: number, text: string]
  toggleSubtask: [taskId: number, subId: number]
  deleteSubtask: [taskId: number, subId: number]
  toggleSelect: [id: number]
  reorder: [taskId: number, targetId: number]
}>()

const collapsed = ref(false)
const expandedTaskId = ref<number | null>(null)
const subtaskInputs = reactive<Record<number, string>>({})

// ===== 编辑模式 =====
const editingTaskId = ref<number | null>(null)
const editText = ref('')
const editPriority = ref(0)
const editDueDate = ref('')
const editDueTime = ref('')
const editCategoryId = ref<number | null>(null)
const editInputRef = ref<HTMLInputElement>()

function startEdit(task: Task) {
  editingTaskId.value = task.id
  editText.value = task.text
  editPriority.value = task.priorityValue
  editCategoryId.value = task.categoryId
  // 解析 dueDateRaw → date + time
  if (task.dueDateRaw) {
    const d = new Date(task.dueDateRaw)
    if (!isNaN(d.getTime())) {
      editDueDate.value = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
      editDueTime.value = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
    } else {
      editDueDate.value = ''
      editDueTime.value = ''
    }
  } else {
    editDueDate.value = ''
    editDueTime.value = ''
  }
  nextTick(() => {
    editInputRef.value?.focus()
    editInputRef.value?.select()
  })
}

async function saveEdit(id: number) {
  const text = editText.value.trim()
  if (!text) return
  let dueDate: string | null = null
  if (editDueDate.value && editDueTime.value) {
    dueDate = `${editDueDate.value}T${editDueTime.value}:00`
  }
  emit('edit', id, {
    text,
    priority: editPriority.value,
    dueDate,
    categoryId: editCategoryId.value ?? 0,
  })
  editingTaskId.value = null
  editText.value = ''
}

function cancelEdit() {
  editingTaskId.value = null
  editText.value = ''
}

// 编辑模式优先级选项
const editPriorities = [
  { value: 0, label: '低', emoji: '🔹' },
  { value: 1, label: '中', emoji: '🔶' },
  { value: 2, label: '高', emoji: '🔥' },
]

// ===== 子任务展开 =====
function toggleExpand(taskId: number) {
  expandedTaskId.value = expandedTaskId.value === taskId ? null : taskId
}

// ===== 拖拽排序（手动模式） =====
const draggingId = ref<number | null>(null)
const dragOverId = ref<number | null>(null)

function hoverBgClass(task: Task): string {
  if (draggingId.value === task.id) return 'opacity-40 bg-[#f0f0f5]'
  if (dragOverId.value === task.id) return 'bg-[#e8edff] border-t-2 border-t-[var(--color-primary)]'
  return 'hover:bg-[#fafafa]'
}

function onDragStart(task: Task, e: DragEvent) {
  draggingId.value = task.id
  e.dataTransfer?.setData('text/plain', String(task.id))
  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
}

function onDragOver(task: Task, e: DragEvent) {
  e.preventDefault()
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
  dragOverId.value = task.id
}

function onDrop(task: Task, e: DragEvent) {
  e.preventDefault()
  const fromId = draggingId.value
  draggingId.value = null
  dragOverId.value = null
  if (fromId && fromId !== task.id) {
    emit('reorder', fromId, task.id)
  }
}

function onDragEnd() {
  draggingId.value = null
  dragOverId.value = null
}

// ===== 批量选择 =====
function isSelected(id: number): boolean {
  return props.selectedIds?.includes(id) ?? false
}

function onTaskClick(task: Task) {
  if (props.batchMode) {
    emit('toggleSelect', task.id)
  } else {
    emit('toggle', task.id)
  }
}

function onAddSubtask(taskId: number) {
  const text = (subtaskInputs[taskId] || '').trim()
  if (!text) return
  emit('addSubtask', taskId, text)
  subtaskInputs[taskId] = ''
}

// ===== 多级排序 =====
const sortMode = computed(() => props.sortMode || 'default')

const sortedTasks = computed(() => {
  const arr = [...props.tasks]
  const mode = sortMode.value

  if (mode === 'manual') {
    // 手动模式：仅 置顶 > 未完成 > sortOrder
    return arr.sort((a, b) => {
      if ((b.isPinned || false) !== (a.isPinned || false)) return (b.isPinned || false) ? 1 : -1
      if (a.done !== b.done) return a.done ? 1 : -1
      return a.sortOrder - b.sortOrder
    })
  }

  if (mode === 'priority') {
    // 优先级模式：置顶 > 未完成 > 优先级 > 创建时间
    return arr.sort((a, b) => {
      if ((b.isPinned || false) !== (a.isPinned || false)) return (b.isPinned || false) ? 1 : -1
      if (a.done !== b.done) return a.done ? 1 : -1
      if (b.priorityValue !== a.priorityValue) return b.priorityValue - a.priorityValue
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }

  if (mode === 'dueDate') {
    // 截止时间模式：置顶 > 未完成 > 过期优先 > 截止时间 > 优先级 > 创建时间
    return arr.sort((a, b) => {
      if ((b.isPinned || false) !== (a.isPinned || false)) return (b.isPinned || false) ? 1 : -1
      if (a.done !== b.done) return a.done ? 1 : -1
      // 过期任务优先
      if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1
      // 有截止时间的排前，无截止时间的排后
      const aDate = a.dueDateRaw ? new Date(a.dueDateRaw).getTime() : Infinity
      const bDate = b.dueDateRaw ? new Date(b.dueDateRaw).getTime() : Infinity
      if (aDate !== bDate) return aDate - bDate
      if (b.priorityValue !== a.priorityValue) return b.priorityValue - a.priorityValue
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }

  // 默认模式：置顶 > 未完成 > 过期优先 > 优先级 > 截止时间 > 创建时间
  return arr.sort((a, b) => {
    if ((b.isPinned || false) !== (a.isPinned || false)) return (b.isPinned || false) ? 1 : -1
    if (a.done !== b.done) return a.done ? 1 : -1
    // 过期任务优先
    if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1
    // 优先级
    if (b.priorityValue !== a.priorityValue) return b.priorityValue - a.priorityValue
    // 截止时间
    const aDate = a.dueDateRaw ? new Date(a.dueDateRaw).getTime() : Infinity
    const bDate = b.dueDateRaw ? new Date(b.dueDateRaw).getTime() : Infinity
    if (aDate !== bDate) return aDate - bDate
    // 创建时间兜底
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
})

function doneSubtasks(subtasks: Subtask[]): number {
  return subtasks.filter(s => s.done).length
}

function subtaskProgress(subtasks: Subtask[]): number {
  if (subtasks.length === 0) return 0
  return Math.round((doneSubtasks(subtasks) / subtasks.length) * 100)
}

// ===== 关键词高亮 =====
interface TextSegment { text: string; highlight: boolean }

function splitHighlight(text: string, keyword: string): TextSegment[] {
  if (!keyword || !text) return [{ text, highlight: false }]
  const lower = text.toLowerCase()
  const kw = keyword.toLowerCase()
  if (!kw || !lower.includes(kw)) return [{ text, highlight: false }]

  const segments: TextSegment[] = []
  let lastIdx = 0
  let idx = lower.indexOf(kw)
  while (idx !== -1) {
    if (idx > lastIdx) segments.push({ text: text.substring(lastIdx, idx), highlight: false })
    segments.push({ text: text.substring(idx, idx + kw.length), highlight: true })
    lastIdx = idx + kw.length
    idx = lower.indexOf(kw, lastIdx)
  }
  if (lastIdx < text.length) segments.push({ text: text.substring(lastIdx), highlight: false })
  return segments
}
</script>
