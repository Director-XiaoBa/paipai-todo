import { Router, Request, Response } from 'express'
import { generateCaptcha, verifyCaptcha, register, login, refreshTokens } from '../services/authService'

const router = Router()

// 获取验证码（SVG 图形验证码）
router.get('/captcha', async (_req: Request, res: Response) => {
  try {
    const { token, svg } = await generateCaptcha()
    res.json({ code: 200, data: { token, svg } })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message || '生成验证码失败' })
  }
})

// 注册
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { username, password, captchaToken, captchaText } = req.body

    // 参数校验
    if (!username || !password || !captchaToken || !captchaText) {
      res.status(400).json({ code: 400, message: '请输入完整信息' })
      return
    }
    if (password.length < 6) {
      res.status(400).json({ code: 400, message: '密码长度不能少于6位' })
      return
    }

    // 验证码校验
    const captchaValid = await verifyCaptcha(captchaToken, captchaText)
    if (!captchaValid) {
      res.status(400).json({ code: 400, message: '验证码错误或已过期' })
      return
    }

    const result = await register(username, password)
    res.json({ code: 200, message: '注册成功', data: result })
  } catch (e: any) {
    const status = e.message === '该用户名已被占用' ? 400 : 500
    res.status(status).json({ code: status, message: e.message || '注册失败' })
  }
})

// 登录
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password, captchaToken, captchaText } = req.body

    // 参数校验
    if (!username || !password || !captchaToken || !captchaText) {
      res.status(400).json({ code: 400, message: '请输入完整信息' })
      return
    }

    // 验证码校验
    const captchaValid = await verifyCaptcha(captchaToken, captchaText)
    if (!captchaValid) {
      res.status(400).json({ code: 400, message: '验证码错误或已过期' })
      return
    }

    const result = await login(username, password)
    res.json({ code: 200, message: '登录成功', data: result })
  } catch (e: any) {
    const status = e.message === '用户名或密码错误' ? 400 : 500
    res.status(status).json({ code: status, message: e.message || '登录失败' })
  }
})

// 刷新 Token
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body
    if (!refreshToken) {
      res.status(400).json({ code: 400, message: '参数缺失' })
      return
    }
    const result = refreshTokens(refreshToken)
    res.json({ code: 200, data: result })
  } catch (e: any) {
    res.status(401).json({ code: 401, message: 'Token 无效或已过期' })
  }
})

export default router
