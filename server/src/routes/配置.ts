import { Router, Response } from 'express'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { adminMiddleware } from '../middleware/admin'
import { getConfig, setConfig } from '../services/configService'

const router = Router()

// 获取系统配置（公开，仅返回非敏感配置）
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const rotationMinutes = await getConfig('rotationMinutes')
    res.json({ code: 200, data: { rotationMinutes: rotationMinutes || '1440' } })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message || '获取配置失败' })
  }
})

// 更新配置（管理员）
router.put('/', authMiddleware, adminMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { key, value } = req.body
    if (!key || value === undefined) {
      res.status(400).json({ code: 400, message: '参数不完整' })
      return
    }
    await setConfig(key, String(value))
    res.json({ code: 200, message: '配置已更新' })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message || '更新配置失败' })
  }
})

export default router
