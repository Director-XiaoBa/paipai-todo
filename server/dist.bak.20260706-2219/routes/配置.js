"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const configService_1 = require("../services/configService");
const router = (0, express_1.Router)();
// 获取系统配置（公开，仅返回非敏感配置）
router.get('/', async (req, res) => {
    try {
        const rotationMinutes = await (0, configService_1.getConfig)('rotationMinutes');
        res.json({ code: 200, data: { rotationMinutes: rotationMinutes || '1440' } });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message || '获取配置失败' });
    }
});
// 更新配置（管理员）
router.put('/', auth_1.authMiddleware, admin_1.adminMiddleware, async (req, res) => {
    try {
        const { key, value } = req.body;
        if (!key || value === undefined) {
            res.status(400).json({ code: 400, message: '参数不完整' });
            return;
        }
        await (0, configService_1.setConfig)(key, String(value));
        res.json({ code: 200, message: '配置已更新' });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message || '更新配置失败' });
    }
});
exports.default = router;
