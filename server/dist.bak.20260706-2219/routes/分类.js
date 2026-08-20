"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
router.use(auth_1.authMiddleware);
// 获取分类列表
router.get('/', async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            where: { userId: req.userId },
            orderBy: { sortOrder: 'asc' },
        });
        res.json({ code: 200, data: categories });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 创建分类
router.post('/', async (req, res) => {
    try {
        const { name, color } = req.body;
        if (!name || !color) {
            res.status(400).json({ code: 400, message: '分类名称和颜色不能为空' });
            return;
        }
        const maxSort = await prisma.category.aggregate({
            where: { userId: req.userId },
            _max: { sortOrder: true },
        });
        const category = await prisma.category.create({
            data: {
                userId: req.userId,
                name,
                color,
                sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
            },
        });
        res.json({ code: 200, data: category });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
// 删除分类（级联删除任务，系统内置分类不可删除）
router.delete('/:id', async (req, res) => {
    try {
        const category = await prisma.category.findFirst({
            where: { id: Number(req.params.id), userId: req.userId },
        });
        if (!category) {
            res.status(404).json({ code: 404, message: '分类不存在' });
            return;
        }
        if (category.isSystem) {
            res.status(403).json({ code: 403, message: '系统内置分类不可删除' });
            return;
        }
        await prisma.category.delete({ where: { id: Number(req.params.id) } });
        res.json({ code: 200, message: 'ok' });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
exports.default = router;
