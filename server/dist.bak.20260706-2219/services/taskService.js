"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listTasks = listTasks;
exports.createTask = createTask;
exports.updateTask = updateTask;
exports.deleteTask = deleteTask;
exports.listTrash = listTrash;
exports.restoreTask = restoreTask;
exports.permanentDeleteTask = permanentDeleteTask;
exports.emptyTrash = emptyTrash;
exports.batchUpdateTasks = batchUpdateTasks;
exports.batchDeleteTasks = batchDeleteTasks;
exports.reorderTasks = reorderTasks;
exports.getStats = getStats;
exports.addSubtask = addSubtask;
exports.updateSubtask = updateSubtask;
exports.deleteSubtask = deleteSubtask;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function listTasks(query) {
    const where = { userId: query.userId, deletedAt: null };
    if (query.categoryId)
        where.categoryId = Number(query.categoryId);
    if (query.priority !== undefined)
        where.priority = Number(query.priority);
    if (query.keyword)
        where.text = { contains: query.keyword };
    if (query.view === 'today') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        where.dueDate = { gte: today, lt: tomorrow };
    }
    return prisma.task.findMany({
        where,
        include: { subtasks: { where: { deletedAt: null }, orderBy: { sortOrder: 'asc' } } },
        orderBy: { sortOrder: 'asc' },
    });
}
async function createTask(input) {
    const maxSort = await prisma.task.aggregate({
        where: { userId: input.userId, categoryId: input.categoryId },
        _max: { sortOrder: true },
    });
    return prisma.task.create({
        data: {
            userId: input.userId,
            categoryId: input.categoryId,
            text: input.text,
            priority: input.priority ?? 0,
            dueDate: input.dueDate ? new Date(input.dueDate) : null,
            followUp: input.followUp ?? null,
            sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
        },
        include: { subtasks: { where: { deletedAt: null } } },
    });
}
async function updateTask(taskId, userId, data) {
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task)
        throw new Error('任务不存在');
    // 白名单过滤：只允许更新这些字段，防止篡改 userId 等
    const allowed = {};
    if (data.text !== undefined)
        allowed.text = data.text;
    if (data.done !== undefined)
        allowed.done = data.done;
    if (data.priority !== undefined)
        allowed.priority = Number(data.priority);
    if (data.dueDate !== undefined)
        allowed.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    if (data.isPinned !== undefined)
        allowed.isPinned = data.isPinned;
    if (data.followUp !== undefined)
        allowed.followUp = data.followUp;
    if (data.categoryId !== undefined)
        allowed.categoryId = Number(data.categoryId);
    if (data.sortOrder !== undefined)
        allowed.sortOrder = Number(data.sortOrder);
    return prisma.task.update({
        where: { id: taskId },
        data: allowed,
        include: { subtasks: { where: { deletedAt: null } } },
    });
}
async function deleteTask(taskId, userId) {
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task)
        throw new Error('任务不存在');
    // 软删除：设置 deletedAt
    await prisma.task.update({
        where: { id: taskId },
        data: { deletedAt: new Date() },
    });
}
// ===== 回收箱 =====
async function listTrash(userId) {
    return prisma.task.findMany({
        where: { userId, deletedAt: { not: null }, permanentlyDeletedAt: null },
        include: { subtasks: { where: { deletedAt: null } } },
        orderBy: { deletedAt: 'desc' },
    });
}
async function restoreTask(taskId, userId) {
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task)
        throw new Error('任务不存在');
    return prisma.task.update({
        where: { id: taskId },
        data: { deletedAt: null },
    });
}
async function permanentDeleteTask(taskId, userId) {
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task)
        throw new Error('任务不存在');
    // 软删除：标记永久删除时间，数据仍保留在数据库
    await prisma.task.update({
        where: { id: taskId },
        data: { permanentlyDeletedAt: new Date() },
    });
}
async function emptyTrash(userId) {
    const result = await prisma.task.updateMany({
        where: { userId, deletedAt: { not: null }, permanentlyDeletedAt: null },
        data: { permanentlyDeletedAt: new Date() },
    });
    return result.count;
}
async function batchUpdateTasks(userId, taskIds, data) {
    const allowed = {};
    if (data.done !== undefined)
        allowed.done = data.done;
    if (data.categoryId !== undefined)
        allowed.categoryId = Number(data.categoryId);
    const result = await prisma.task.updateMany({
        where: { id: { in: taskIds }, userId, deletedAt: null },
        data: allowed,
    });
    return result.count;
}
async function batchDeleteTasks(userId, taskIds) {
    const result = await prisma.task.updateMany({
        where: { id: { in: taskIds }, userId, deletedAt: null },
        data: { deletedAt: new Date() },
    });
    return result.count;
}
async function reorderTasks(userId, items) {
    // 逐条更新 sortOrder（Prisma 不支持 updateMany 逐条不同值）
    const promises = items.map(item => prisma.task.updateMany({
        where: { id: item.id, userId },
        data: { sortOrder: item.sortOrder },
    }));
    await Promise.all(promises);
}
async function getStats(userId) {
    const tasks = await prisma.task.findMany({
        where: { userId, deletedAt: null },
        include: { category: true },
    });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const todayTasks = await prisma.task.findMany({
        where: { userId, deletedAt: null, dueDate: { gte: today, lt: tomorrow } },
    });
    // 按分类统计
    const categoryMap = new Map();
    for (const t of tasks) {
        if (!categoryMap.has(t.categoryId)) {
            categoryMap.set(t.categoryId, {
                id: t.categoryId,
                name: t.category.name,
                total: 0,
                done: 0,
            });
        }
        const c = categoryMap.get(t.categoryId);
        c.total++;
        if (t.done)
            c.done++;
    }
    return {
        total: tasks.length,
        done: tasks.filter(t => t.done).length,
        todayTotal: todayTasks.length,
        todayDone: todayTasks.filter(t => t.done).length,
        categories: Array.from(categoryMap.values()),
    };
}
// ===== 子任务 =====
async function addSubtask(taskId, userId, text) {
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task)
        throw new Error('任务不存在');
    const maxSort = await prisma.subtask.aggregate({
        where: { taskId },
        _max: { sortOrder: true },
    });
    const subtask = await prisma.subtask.create({
        data: {
            taskId,
            text,
            sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
        },
    });
    await recalcTaskProgress(taskId);
    return subtask;
}
async function updateSubtask(taskId, subId, userId, data) {
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task)
        throw new Error('任务不存在');
    const updated = await prisma.subtask.update({
        where: { id: subId },
        data,
    });
    await recalcTaskProgress(taskId);
    return updated;
}
async function deleteSubtask(taskId, subId, userId) {
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task)
        throw new Error('任务不存在');
    // 软删除：设置 deletedAt
    await prisma.subtask.update({
        where: { id: subId },
        data: { deletedAt: new Date() },
    });
    await recalcTaskProgress(taskId);
}
// 重新计算父任务进度：子任务全部完成 → 父任务标记完成
async function recalcTaskProgress(taskId) {
    const subtasks = await prisma.subtask.findMany({ where: { taskId, deletedAt: null } });
    if (subtasks.length === 0)
        return;
    const allDone = subtasks.every(s => s.done);
    await prisma.task.update({
        where: { id: taskId },
        data: { done: allDone },
    });
}
