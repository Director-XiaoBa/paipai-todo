"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConfig = getConfig;
exports.setConfig = setConfig;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
// 获取配置值
async function getConfig(key) {
    const record = await prisma.appConfig.findUnique({ where: { key } });
    return record?.value || null;
}
// 设置配置值
async function setConfig(key, value) {
    return prisma.appConfig.upsert({
        where: { key },
        update: { value },
        create: { key, value },
    });
}
