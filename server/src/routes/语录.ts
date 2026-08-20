import { Router, Request, Response } from 'express'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { adminMiddleware } from '../middleware/admin'
import { getAllQuotes, getTodayQuote, createQuote, updateQuote, deleteQuote } from '../services/quoteService'

const router = Router()

// 获取今日语录（公开，无需登录）
router.get('/today', async (_req: Request, res: Response) => {
  try {
    const quote = await getTodayQuote()
    res.json({ code: 200, data: quote })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message || '获取语录失败' })
  }
})

// 获取全部语录（管理员）
router.get('/all', authMiddleware, adminMiddleware, async (_req: Request, res: Response) => {
  try {
    const quotes = await getAllQuotes()
    res.json({ code: 200, data: quotes })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message || '获取语录失败' })
  }
})

// 创建语录（管理员）
router.post('/', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { text, author } = req.body
    if (!text || text.trim().length === 0) {
      res.status(400).json({ code: 400, message: '语录内容不能为空' })
      return
    }
    if (text.length > 500) {
      res.status(400).json({ code: 400, message: '语录内容不能超过500字' })
      return
    }
    const quote = await createQuote(text.trim(), author?.trim() || '')
    res.json({ code: 200, message: '创建成功', data: quote })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message || '创建语录失败' })
  }
})

// 更新语录（管理员）
router.put('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string)
    if (isNaN(id)) {
      res.status(400).json({ code: 400, message: '参数错误' })
      return
    }
    const { text, author, enabled } = req.body
    const updateData: any = {}
    if (text !== undefined) updateData.text = text.trim()
    if (author !== undefined) updateData.author = author.trim()
    if (enabled !== undefined) updateData.enabled = enabled

    const quote = await updateQuote(id, updateData)
    res.json({ code: 200, message: '更新成功', data: quote })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message || '更新语录失败' })
  }
})

// 删除语录（管理员）
router.delete('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string)
    if (isNaN(id)) {
      res.status(400).json({ code: 400, message: '参数错误' })
      return
    }
    await deleteQuote(id)
    res.json({ code: 200, message: '删除成功' })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message || '删除语录失败' })
  }
})

export default router
