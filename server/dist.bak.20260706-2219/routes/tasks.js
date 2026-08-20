"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const taskService = __importStar(require("../services/taskService"));
const router = (0, express_1.Router)();
router.use(auth_1.authMiddleware);
// 获取任务列表
router.get('/', async (req, res) => {
    try {
        const { categoryId, priority, view, keyword } = req.query;
        const tasks = await taskService.listTasks({
            userId: req.userId,
            categoryId: categoryId ? Number(categoryId) : undefined,
            priority: priority !== undefined ? Number(priority) : undefined,
            view: view,
            keyword: keyword,
        });
        res.json({ code: 200, data: tasks });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 创建任务
router.post('/', async (req, res) => {
    try {
        const { text, categoryId, priority, dueDate } = req.body;
        if (!text || !categoryId) {
            res.status(400).json({ code: 400, message: '任务内容和分类不能为空' });
            return;
        }
        const task = await taskService.createTask({ userId: req.userId, text, categoryId, priority, dueDate });
        res.json({ code: 200, data: task });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 更新任务
router.put('/:id', async (req, res) => {
    try {
        const task = await taskService.updateTask(Number(req.params.id), req.userId, req.body);
        res.json({ code: 200, data: task });
    }
    catch (e) {
        res.status(e.message === '任务不存在' ? 404 : 500).json({ code: 404, message: e.message });
    }
});
// 删除任务（软删除 → 回收箱）
router.delete('/:id', async (req, res) => {
    try {
        await taskService.deleteTask(Number(req.params.id), req.userId);
        res.json({ code: 200, message: 'ok' });
    }
    catch (e) {
        res.status(e.message === '任务不存在' ? 404 : 500).json({ code: 404, message: e.message });
    }
});
// 回收箱：列出已删除任务
router.get('/trash/list', async (req, res) => {
    try {
        const tasks = await taskService.listTrash(req.userId);
        res.json({ code: 200, data: tasks });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 回收箱：还原任务
router.post('/trash/:id/restore', async (req, res) => {
    try {
        const task = await taskService.restoreTask(Number(req.params.id), req.userId);
        res.json({ code: 200, data: task });
    }
    catch (e) {
        res.status(e.message === '任务不存在' ? 404 : 500).json({ code: 404, message: e.message });
    }
});
// 回收箱：永久删除
router.delete('/trash/:id/permanent', async (req, res) => {
    try {
        await taskService.permanentDeleteTask(Number(req.params.id), req.userId);
        res.json({ code: 200, message: 'ok' });
    }
    catch (e) {
        res.status(e.message === '任务不存在' ? 404 : 500).json({ code: 404, message: e.message });
    }
});
// 回收箱：清空（批量）
router.delete('/trash/empty', async (req, res) => {
    try {
        const count = await taskService.emptyTrash(req.userId);
        res.json({ code: 200, message: 'ok', count });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 批量操作：完成/取消完成/移动分类
router.post('/batch/update', async (req, res) => {
    try {
        const { taskIds, done, categoryId } = req.body;
        if (!Array.isArray(taskIds) || taskIds.length === 0) {
            res.status(400).json({ code: 400, message: 'taskIds 不能为空' });
            return;
        }
        const count = await taskService.batchUpdateTasks(req.userId, taskIds, { done, categoryId });
        res.json({ code: 200, message: 'ok', count });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 批量删除（软删除 → 回收箱）
router.post('/batch/delete', async (req, res) => {
    try {
        const { taskIds } = req.body;
        if (!Array.isArray(taskIds) || taskIds.length === 0) {
            res.status(400).json({ code: 400, message: 'taskIds 不能为空' });
            return;
        }
        const count = await taskService.batchDeleteTasks(req.userId, taskIds);
        res.json({ code: 200, message: 'ok', count });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 批量重排序
router.post('/batch/reorder', async (req, res) => {
    try {
        const { items } = req.body;
        if (!Array.isArray(items) || items.length === 0) {
            res.status(400).json({ code: 400, message: 'items 不能为空' });
            return;
        }
        await taskService.reorderTasks(req.userId, items);
        res.json({ code: 200, message: 'ok' });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 创建子任务
router.post('/:id/subtasks', async (req, res) => {
    try {
        const subtask = await taskService.addSubtask(Number(req.params.id), req.userId, req.body.text);
        res.json({ code: 200, data: subtask });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 更新子任务
router.put('/:id/subtasks/:subId', async (req, res) => {
    try {
        const subtask = await taskService.updateSubtask(Number(req.params.id), Number(req.params.subId), req.userId, req.body);
        res.json({ code: 200, data: subtask });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 删除子任务
router.delete('/:id/subtasks/:subId', async (req, res) => {
    try {
        await taskService.deleteSubtask(Number(req.params.id), Number(req.params.subId), req.userId);
        res.json({ code: 200, message: 'ok' });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
exports.default = router;
