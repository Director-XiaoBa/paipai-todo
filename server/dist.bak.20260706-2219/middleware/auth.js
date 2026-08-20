"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const jwt_1 = require("../utils/jwt");
function authMiddleware(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        res.status(401).json({ code: 401, message: '未登录，请先登录' });
        return;
    }
    try {
        const token = header.slice(7);
        const payload = (0, jwt_1.verifyAccessToken)(token);
        req.userId = payload.userId;
        req.isAdmin = payload.isAdmin;
        next();
    }
    catch {
        res.status(401).json({ code: 401, message: '登录已过期，请重新登录' });
    }
}
