"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const quoteService_1 = require("../services/quoteService");
const router = (0, express_1.Router)();
// 获取今日语录（公开，无需登录）
router.get('/today', async (_req, res) => {
    try {
        const quote = await (0, quoteService_1.getTodayQuote)();
        res.json({ code: 200, data: quote });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message || '获取语录失败' });
    }
});
// 获取全部语录（管理员）
router.get('/all', auth_1.authMiddleware, admin_1.adminMiddleware, async (_req, res) => {
    try {
        const quotes = await (0, quoteService_1.getAllQuotes)();
        res.json({ code: 200, data: quotes });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message || '获取语录失败' });
    }
});
// 创建语录（管理员）
router.post('/', auth_1.authMiddleware, admin_1.adminMiddleware, async (req, res) => {
    try {
        const { text, author } = req.body;
        if (!text || text.trim().length === 0) {
            res.status(400).json({ code: 400, message: '语录内容不能为空' });
            return;
        }
        if (text.length > 500) {
            res.status(400).json({ code: 400, message: '语录内容不能超过500字' });
            return;
        }
        const quote = await (0, quoteService_1.createQuote)(text.trim(), author?.trim() || '');
        res.json({ code: 200, message: '创建成功', data: quote });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message || '创建语录失败' });
    }
});
// 更新语录（管理员）
router.put('/:id', auth_1.authMiddleware, admin_1.adminMiddleware, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({ code: 400, message: '参数错误' });
            return;
        }
        const { text, author, enabled } = req.body;
        const updateData = {};
        if (text !== undefined)
            updateData.text = text.trim();
        if (author !== undefined)
            updateData.author = author.trim();
        if (enabled !== undefined)
            updateData.enabled = enabled;
        const quote = await (0, quoteService_1.updateQuote)(id, updateData);
        res.json({ code: 200, message: '更新成功', data: quote });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message || '更新语录失败' });
    }
});
// 删除语录（管理员）
router.delete('/:id', auth_1.authMiddleware, admin_1.adminMiddleware, async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({ code: 400, message: '参数错误' });
            return;
        }
        await (0, quoteService_1.deleteQuote)(id);
        res.json({ code: 200, message: '删除成功' });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message || '删除语录失败' });
    }
});
exports.default = router;
