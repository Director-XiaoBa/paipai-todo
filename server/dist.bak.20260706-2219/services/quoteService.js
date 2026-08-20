"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllQuotes = getAllQuotes;
exports.getTodayQuote = getTodayQuote;
exports.createQuote = createQuote;
exports.updateQuote = updateQuote;
exports.deleteQuote = deleteQuote;
const client_1 = require("@prisma/client");
const configService_1 = require("./configService");
const prisma = new client_1.PrismaClient();
// 获取所有语录（管理员用）
async function getAllQuotes() {
    return prisma.quote.findMany({
        orderBy: { createdAt: 'desc' },
    });
}
// 获取当前轮训窗口的语录（所有用户用）
async function getTodayQuote() {
    const quotes = await prisma.quote.findMany({
        where: { enabled: true },
        orderBy: { id: 'asc' },
    });
    if (quotes.length === 0) {
        return { id: 0, text: '忙碌的一天开始了，加油！', author: '' };
    }
    // 从配置读取轮训间隔（默认1440分钟 = 24小时）
    const rotation = await (0, configService_1.getConfig)('rotationMinutes');
    let interval = parseInt(rotation || '1440');
    if (interval < 1)
        interval = 1440;
    // 按时间窗口取模：每 interval 分钟换一条
    const now = Date.now();
    const windows = Math.floor(now / (interval * 60 * 1000));
    const index = windows % quotes.length;
    return quotes[index];
}
// 创建语录（管理员）
async function createQuote(text, author = '') {
    return prisma.quote.create({
        data: { text, author },
    });
}
// 更新语录（管理员）
async function updateQuote(id, data) {
    return prisma.quote.update({
        where: { id },
        data,
    });
}
// 删除语录（管理员）
async function deleteQuote(id) {
    return prisma.quote.delete({ where: { id } });
}
