import { defineStore } from 'pinia'
import { ref } from 'vue'
import { tasksApi } from '../api/tasks'
import { categoriesApi } from '../api/分类'

export interface Task {
  id: number
  text: string
  done: boolean
  priority: number
  dueDate: string | null
  isPinned?: boolean
  categoryId: number
  sortOrder: number
  createdAt: string
  subtasks: Subtask[]
}

export interface Subtask {
  id: number
  taskId: number
  text: string
  done: boolean
  sortOrder: number
}

export interface Category {
  id: number
  name: string
  color: string
  isSystem?: boolean
  sortOrder: number
  taskCount?: number
}

export interface Stats {
  total: number
  done: number
  todayTotal: number
  todayDone: number
  categories: { id: number; name: string; total: number; done: number }[]
}

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>([])
  const categories = ref<Category[]>([])
  const stats = ref<Stats | null>(null)
  const loading = ref(false)

  // 全量加载（仅首次进入页面时显示 loading）
  async function fetchAll() {
    const isFirstLoad = tasks.value.length === 0 && categories.value.length === 0
    if (isFirstLoad) loading.value = true
    try {
      const [t, c, s] = await Promise.all([
        tasksApi.list(),
        categoriesApi.list(),
        tasksApi.stats(),
      ])
      tasks.value = t
      categories.value = c
      stats.value = s
    } finally {
      loading.value = false
    }
  }

  // 静默刷新统计（不触发 loading，不替换任务列表）
  async function fetchStats() {
    try {
      stats.value = await tasksApi.stats()
    } catch {
      // 统计刷新失败不影响主流程
    }
  }

  // 本地计算父任务 done 状态（子任务全部完成 → 父任务完成）
  function recalcParentDone(taskId: number) {
    const task = tasks.value.find(t => t.id === taskId)
    if (!task || !task.subtasks || task.subtasks.length === 0) return
    task.done = task.subtasks.every(s => s.done)
  }

  async function addTask(text: string, categoryId: number, priority: number = 0, dueDate: string | null = null) {
    const task = await tasksApi.create({ text, categoryId, priority, dueDate })
    tasks.value.unshift(task)
    await fetchStats()
  }

  async function toggleTask(id: number) {
    const task = tasks.value.find(t => t.id === id)
    if (!task) return
    const updated = await tasksApi.update(id, { done: !task.done })
    Object.assign(task, updated)
    await fetchStats()
  }

  async function deleteTask(id: number) {
    await tasksApi.delete(id)
    tasks.value = tasks.value.filter(t => t.id !== id)
    await fetchStats()
  }

  async function pinTask(id: number) {
    const task = tasks.value.find(t => t.id === id)
    if (!task) return
    const updated = await tasksApi.update(id, { isPinned: !task.isPinned })
    Object.assign(task, updated)
  }

  async function updateTask(id: number, data: Partial<Task>) {
    const updated = await tasksApi.update(id, data)
    const idx = tasks.value.findIndex(t => t.id === id)
    if (idx >= 0) Object.assign(tasks.value[idx], updated)
    await fetchStats()
  }

  async function addSubtask(taskId: number, text: string) {
    const subtask = await tasksApi.addSubtask(taskId, text)
    const task = tasks.value.find(t => t.id === taskId)
    if (task) {
      task.subtasks.push(subtask)
      recalcParentDone(taskId)
    }
    await fetchStats()
  }

  async function toggleSubtask(taskId: number, subId: number) {
    const task = tasks.value.find(t => t.id === taskId)
    if (!task) return
    const sub = task.subtasks.find(s => s.id === subId)
    if (!sub) return
    const updated = await tasksApi.updateSubtask(taskId, subId, { done: !sub.done })
    Object.assign(sub, updated)
    recalcParentDone(taskId)
    await fetchStats()
  }

  async function deleteSubtask(taskId: number, subId: number) {
    await tasksApi.deleteSubtask(taskId, subId)
    const task = tasks.value.find(t => t.id === taskId)
    if (task) {
      task.subtasks = task.subtasks.filter(s => s.id !== subId)
      recalcParentDone(taskId)
    }
    await fetchStats()
  }

  async function createCategory(name: string, color: string) {
    await categoriesApi.create({ name, color })
    // 分类变更需要重新拉分类列表，但不触发 loading
    const c = await categoriesApi.list()
    categories.value = c
    await fetchStats()
  }

  async function deleteCategory(id: number) {
    await categoriesApi.delete(id)
    categories.value = categories.value.filter(c => c.id !== id)
    tasks.value = tasks.value.filter(t => t.categoryId !== id)
    await fetchStats()
  }

  return {
    tasks, categories, stats, loading,
    fetchAll, fetchStats, addTask, toggleTask, deleteTask, updateTask, pinTask,
    addSubtask, toggleSubtask, deleteSubtask,
    createCategory, deleteCategory,
  }
})
