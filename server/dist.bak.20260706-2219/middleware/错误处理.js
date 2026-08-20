"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
function errorHandler(err, _req, res, _next) {
    console.error('[服务器错误]', err.message);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
}
