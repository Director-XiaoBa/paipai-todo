import svgCaptcha from 'svg-captcha'
import { v4 as uuidv4 } from 'uuid'
import { PrismaClient } from '@prisma/client'
import { hashPassword, comparePassword } from '../utils/password'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt'

const prisma = new PrismaClient()

// 生成验证码（SVG 图形验证码）
export async function generateCaptcha() {
  const captcha = svgCaptcha.createMathExpr({
    fontSize: 50,
    color: true,
    noise: 2,
    mathOperator: '+',
    background: '#f0f3ff',
  })
  const token = uuidv4()
  await prisma.captcha.create({
    data: {
      token,
      text: captcha.text,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 分钟过期
    },
  })
  return { token, svg: captcha.data }
}

// 校验验证码
export async function verifyCaptcha(token: string, text: string): Promise<boolean> {
  const record = await prisma.captcha.findUnique({ where: { token } })
  if (!record) return false
  // 使用后删除（一次性使用）
  await prisma.captcha.delete({ where: { token } })
  if (record.expiresAt < new Date()) return false
  return record.text.toLowerCase() === text.toLowerCase()
}

// 确保用户拥有默认分类（注册/登录时调用，幂等）
export async function ensureDefaultCategories(userId: number) {
  const existing = await prisma.category.findMany({ where: { userId } })
  // 如果没有任何分类，创建默认分类
  if (existing.length === 0) {
    const presetCategories = [
      { userId, name: '待办', color: '#4b7bf5', isSystem: true, sortOrder: 0 },
      { userId, name: '工作', color: '#e67e22', isSystem: false, sortOrder: 1 },
      { userId, name: '学习', color: '#e53e3e', isSystem: false, sortOrder: 2 },
      { userId, name: '游玩', color: '#38a169', isSystem: false, sortOrder: 3 },
    ]
    await prisma.category.createMany({ data: presetCategories })
    return
  }
  // 如果有分类但没有"待办"系统分类，补建
  const hasTodoCat = existing.some(c => c.name === '待办' && c.isSystem)
  if (!hasTodoCat) {
    try {
      await prisma.category.create({
        data: { userId, name: '待办', color: '#4b7bf5', isSystem: true, sortOrder: 0 },
      })
    } catch {
      // 已存在同名分类则忽略（unique constraint）
    }
  }
}

// 注册
export async function register(username: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { username } })
  if (existing) throw new Error('该用户名已被占用')

  const passwordHash = await hashPassword(password)
  
  // 第一个注册的用户自动成为管理员
  const userCount = await prisma.user.count()
  const isAdmin = userCount === 0
  
  const user = await prisma.user.create({
    data: { username, passwordHash, isAdmin },
  })

  // 创建预设分类（待办为系统内置，不可删除）
  const presetCategories = [
    { userId: user.id, name: '待办', color: '#4b7bf5', isSystem: true, sortOrder: 0 },
    { userId: user.id, name: '工作', color: '#e67e22', isSystem: false, sortOrder: 1 },
    { userId: user.id, name: '学习', color: '#e53e3e', isSystem: false, sortOrder: 2 },
    { userId: user.id, name: '游玩', color: '#38a169', isSystem: false, sortOrder: 3 },
  ]
  await prisma.category.createMany({ data: presetCategories })

  const accessToken = signAccessToken(user.id, isAdmin)
  const refreshToken = signRefreshToken(user.id)
  return {
    user: { id: user.id, username: user.username, isAdmin },
    accessToken,
    refreshToken,
  }
}

// 登录
export async function login(username: string, password: string) {
  const user = await prisma.user.findUnique({ where: { username } })
  if (!user) throw new Error('用户名或密码错误')

  const valid = await comparePassword(password, user.passwordHash)
  if (!valid) throw new Error('用户名或密码错误')

  // 确保用户有默认分类
  await ensureDefaultCategories(user.id)

  const accessToken = signAccessToken(user.id, user.isAdmin)
  const refreshToken = signRefreshToken(user.id)
  return {
    user: { id: user.id, username: user.username, isAdmin: user.isAdmin },
    accessToken,
    refreshToken,
  }
}

// 刷新 Token
export function refreshTokens(token: string) {
  const payload = verifyRefreshToken(token)
  return {
    accessToken: signAccessToken(payload.userId),
    refreshToken: signRefreshToken(payload.userId),
  }
}
