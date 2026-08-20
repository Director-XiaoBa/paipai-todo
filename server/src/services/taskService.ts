import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export interface CreateTaskInput {
  userId: number
  categoryId: number
  text: string
  priority?: number
  dueDate?: string | null
}

export interface ListTasksQuery {
  userId: number
  categoryId?: number
  priority?: number
  view?: string
  keyword?: string
}

export async function listTasks(query: ListTasksQuery) {
  const where: any = { userId: query.userId, deletedAt: null }

  if (query.categoryId) where.categoryId = Number(query.categoryId)
  if (query.priority !== undefined) where.priority = Number(query.priority)
  if (query.keyword) where.text = { contains: query.keyword }
  if (query.view === 'today') {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    where.dueDate = { gte: today, lt: tomorrow }
  }

  return prisma.task.findMany({
    where,
    include: { subtasks: { where: { deletedAt: null }, orderBy: { sortOrder: 'asc' } } },
    orderBy: { sortOrder: 'asc' },
  })
}

export async function createTask(input: CreateTaskInput) {
  const maxSort = await prisma.task.aggregate({
    where: { userId: input.userId, categoryId: input.categoryId },
    _max: { sortOrder: true },
  })
  return prisma.task.create({
    data: {
      userId: input.userId,
      categoryId: input.categoryId,
      text: input.text,
      priority: input.priority ?? 0,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
    },
    include: { subtasks: { where: { deletedAt: null } } },
  })
}

export async function updateTask(taskId: number, userId: number, data: any) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) throw new Error('任务不存在')

  // 白名单过滤：只允许更新这些字段，防止篡改 userId 等
  const allowed: Record<string, any> = {}
  if (data.text !== undefined) allowed.text = data.text
  if (data.done !== undefined) allowed.done = data.done
  if (data.priority !== undefined) allowed.priority = Number(data.priority)
  if (data.dueDate !== undefined) allowed.dueDate = data.dueDate ? new Date(data.dueDate) : null
  if (data.isPinned !== undefined) allowed.isPinned = data.isPinned
  if (data.categoryId !== undefined) allowed.categoryId = Number(data.categoryId)
  if (data.sortOrder !== undefined) allowed.sortOrder = Number(data.sortOrder)

  return prisma.task.update({
    where: { id: taskId },
    data: allowed,
    include: { subtasks: { where: { deletedAt: null } } },
  })
}

export async function deleteTask(taskId: number, userId: number) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) throw new Error('任务不存在')
  // 软删除：设置 deletedAt
  await prisma.task.update({
    where: { id: taskId },
    data: { deletedAt: new Date() },
  })
}

// ===== 回收箱 =====

export async function listTrash(userId: number) {
  return prisma.task.findMany({
    where: { userId, deletedAt: { not: null }, permanentlyDeletedAt: null },
    include: { subtasks: { where: { deletedAt: null } } },
    orderBy: { deletedAt: 'desc' },
  })
}

export async function restoreTask(taskId: number, userId: number) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) throw new Error('任务不存在')
  return prisma.task.update({
    where: { id: taskId },
    data: { deletedAt: null },
  })
}

export async function permanentDeleteTask(taskId: number, userId: number) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) throw new Error('任务不存在')
  // 软删除：标记永久删除时间，数据仍保留在数据库
  await prisma.task.update({
    where: { id: taskId },
    data: { permanentlyDeletedAt: new Date() },
  })
}

export async function emptyTrash(userId: number) {
  const result = await prisma.task.updateMany({
    where: { userId, deletedAt: { not: null }, permanentlyDeletedAt: null },
    data: { permanentlyDeletedAt: new Date() },
  })
  return result.count
}

export async function batchUpdateTasks(userId: number, taskIds: number[], data: { done?: boolean; categoryId?: number }) {
  const allowed: Record<string, any> = {}
  if (data.done !== undefined) allowed.done = data.done
  if (data.categoryId !== undefined) allowed.categoryId = Number(data.categoryId)
  const result = await prisma.task.updateMany({
    where: { id: { in: taskIds }, userId, deletedAt: null },
    data: allowed,
  })
  return result.count
}

export async function batchDeleteTasks(userId: number, taskIds: number[]) {
  const result = await prisma.task.updateMany({
    where: { id: { in: taskIds }, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  })
  return result.count
}

export async function reorderTasks(userId: number, items: { id: number; sortOrder: number }[]) {
  // 逐条更新 sortOrder（Prisma 不支持 updateMany 逐条不同值）
  const promises = items.map(item =>
    prisma.task.updateMany({
      where: { id: item.id, userId },
      data: { sortOrder: item.sortOrder },
    })
  )
  await Promise.all(promises)
}

export async function getStats(userId: number) {
  const tasks = await prisma.task.findMany({
    where: { userId, deletedAt: null },
    include: { category: true },
  })

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const todayTasks = await prisma.task.findMany({
    where: { userId, deletedAt: null, dueDate: { gte: today, lt: tomorrow } },
  })

  // 按分类统计
  const categoryMap = new Map<number, { id: number; name: string; total: number; done: number }>()
  for (const t of tasks) {
    if (!categoryMap.has(t.categoryId)) {
      categoryMap.set(t.categoryId, {
        id: t.categoryId,
        name: t.category.name,
        total: 0,
        done: 0,
      })
    }
    const c = categoryMap.get(t.categoryId)!
    c.total++
    if (t.done) c.done++
  }

  return {
    total: tasks.length,
    done: tasks.filter(t => t.done).length,
    todayTotal: todayTasks.length,
    todayDone: todayTasks.filter(t => t.done).length,
    categories: Array.from(categoryMap.values()),
  }
}

// ===== 子任务 =====

export async function addSubtask(taskId: number, userId: number, text: string) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) throw new Error('任务不存在')

  const maxSort = await prisma.subtask.aggregate({
    where: { taskId },
    _max: { sortOrder: true },
  })
  const subtask = await prisma.subtask.create({
    data: {
      taskId,
      text,
      sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
    },
  })

  await recalcTaskProgress(taskId)
  return subtask
}

export async function updateSubtask(taskId: number, subId: number, userId: number, data: { done?: boolean; text?: string }) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) throw new Error('任务不存在')

  const updated = await prisma.subtask.update({
    where: { id: subId },
    data,
  })

  await recalcTaskProgress(taskId)
  return updated
}

export async function deleteSubtask(taskId: number, subId: number, userId: number) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) throw new Error('任务不存在')
  // 软删除：设置 deletedAt
  await prisma.subtask.update({
    where: { id: subId },
    data: { deletedAt: new Date() },
  })
  await recalcTaskProgress(taskId)
}

// 重新计算父任务进度：子任务全部完成 → 父任务标记完成
async function recalcTaskProgress(taskId: number) {
  const subtasks = await prisma.subtask.findMany({ where: { taskId, deletedAt: null } })
  if (subtasks.length === 0) return

  const allDone = subtasks.every(s => s.done)
  await prisma.task.update({
    where: { id: taskId },
    data: { done: allDone },
  })
}
