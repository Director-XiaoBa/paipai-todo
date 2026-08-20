"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const taskService_1 = require("../services/taskService");
const router = (0, express_1.Router)();
router.use(auth_1.authMiddleware);
router.get('/', async (req, res) => {
    try {
        const stats = await (0, taskService_1.getStats)(req.userId);
        res.json({ code: 200, data: stats });
    }
    catch (e) {
        res.status(500).json({ code: 500, message: e.message });
    }
});
exports.default = router;
