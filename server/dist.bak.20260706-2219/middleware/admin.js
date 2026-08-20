"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminMiddleware = adminMiddleware;
function adminMiddleware(req, res, next) {
    if (!req.userId) {
        res.status(401).json({ code: 401, message: '未登录，请先登录' });
        return;
    }
    // @ts-ignore isAdmin 已在 JWT 验证时注入
    if (!req.isAdmin) {
        res.status(403).json({ code: 403, message: '无权限，仅管理员可操作' });
        return;
    }
    next();
}
