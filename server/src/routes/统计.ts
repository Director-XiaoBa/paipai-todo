import { Router, Response } from 'express'
import { AuthRequest, authMiddleware } from '../middleware/auth'
import { getStats } from '../services/taskService'

const router = Router()
router.use(authMiddleware)

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const stats = await getStats(req.userId!)
    res.json({ code: 200, data: stats })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message })
  }
})

export default router
