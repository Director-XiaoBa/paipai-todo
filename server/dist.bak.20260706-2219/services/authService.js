"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCaptcha = generateCaptcha;
exports.verifyCaptcha = verifyCaptcha;
exports.ensureDefaultCategories = ensureDefaultCategories;
exports.register = register;
exports.login = login;
exports.refreshTokens = refreshTokens;
const svg_captcha_1 = __importDefault(require("svg-captcha"));
const uuid_1 = require("uuid");
const client_1 = require("@prisma/client");
const password_1 = require("../utils/password");
const jwt_1 = require("../utils/jwt");
const prisma = new client_1.PrismaClient();
// 生成验证码（SVG 图形验证码）
async function generateCaptcha() {
    const captcha = svg_captcha_1.default.createMathExpr({
        fontSize: 50,
        color: true,
        noise: 2,
        mathOperator: '+',
        background: '#f0f3ff',
    });
    const token = (0, uuid_1.v4)();
    await prisma.captcha.create({
        data: {
            token,
            text: captcha.text,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 分钟过期
        },
    });
    return { token, svg: captcha.data };
}
// 校验验证码
async function verifyCaptcha(token, text) {
    const record = await prisma.captcha.findUnique({ where: { token } });
    if (!record)
        return false;
    // 使用后删除（一次性使用）
    await prisma.captcha.delete({ where: { token } });
    if (record.expiresAt < new Date())
        return false;
    return record.text.toLowerCase() === text.toLowerCase();
}
// 确保用户拥有默认分类（注册/登录时调用，幂等）
async function ensureDefaultCategories(userId) {
    const existing = await prisma.category.findMany({ where: { userId } });
    // 如果没有任何分类，创建默认分类
    if (existing.length === 0) {
        const presetCategories = [
            { userId, name: '待办', color: '#4b7bf5', isSystem: true, sortOrder: 0 },
            { userId, name: '工作', color: '#e67e22', isSystem: false, sortOrder: 1 },
            { userId, name: '学习', color: '#e53e3e', isSystem: false, sortOrder: 2 },
            { userId, name: '游玩', color: '#38a169', isSystem: false, sortOrder: 3 },
        ];
        await prisma.category.createMany({ data: presetCategories });
        return;
    }
    // 如果有分类但没有"待办"系统分类，补建
    const hasTodoCat = existing.some(c => c.name === '待办' && c.isSystem);
    if (!hasTodoCat) {
        try {
            await prisma.category.create({
                data: { userId, name: '待办', color: '#4b7bf5', isSystem: true, sortOrder: 0 },
            });
        }
        catch {
            // 已存在同名分类则忽略（unique constraint）
        }
    }
}
// 注册
async function register(username, password) {
    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing)
        throw new Error('该用户名已被占用');
    const passwordHash = await (0, password_1.hashPassword)(password);
    // 第一个注册的用户自动成为管理员
    const userCount = await prisma.user.count();
    const isAdmin = userCount === 0;
    const user = await prisma.user.create({
        data: { username, passwordHash, isAdmin },
    });
    // 创建预设分类（待办为系统内置，不可删除）
    const presetCategories = [
        { userId: user.id, name: '待办', color: '#4b7bf5', isSystem: true, sortOrder: 0 },
        { userId: user.id, name: '工作', color: '#e67e22', isSystem: false, sortOrder: 1 },
        { userId: user.id, name: '学习', color: '#e53e3e', isSystem: false, sortOrder: 2 },
        { userId: user.id, name: '游玩', color: '#38a169', isSystem: false, sortOrder: 3 },
    ];
    await prisma.category.createMany({ data: presetCategories });
    const accessToken = (0, jwt_1.signAccessToken)(user.id, isAdmin);
    const refreshToken = (0, jwt_1.signRefreshToken)(user.id);
    return {
        user: { id: user.id, username: user.username, isAdmin },
        accessToken,
        refreshToken,
    };
}
// 登录
async function login(username, password) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user)
        throw new Error('用户名或密码错误');
    const valid = await (0, password_1.comparePassword)(password, user.passwordHash);
    if (!valid)
        throw new Error('用户名或密码错误');
    // 确保用户有默认分类
    await ensureDefaultCategories(user.id);
    const accessToken = (0, jwt_1.signAccessToken)(user.id, user.isAdmin);
    const refreshToken = (0, jwt_1.signRefreshToken)(user.id);
    return {
        user: { id: user.id, username: user.username, isAdmin: user.isAdmin },
        accessToken,
        refreshToken,
    };
}
// 刷新 Token
function refreshTokens(token) {
    const payload = (0, jwt_1.verifyRefreshToken)(token);
    return {
        accessToken: (0, jwt_1.signAccessToken)(payload.userId),
        refreshToken: (0, jwt_1.signRefreshToken)(payload.userId),
    };
}
