import { Router, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { AuthRequest, authMiddleware } from '../middleware/auth'

const prisma = new PrismaClient()
const router = Router()
router.use(authMiddleware)

// 获取分类列表
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      where: { userId: req.userId! },
      orderBy: { sortOrder: 'asc' },
    })
    res.json({ code: 200, data: categories })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message })
  }
})

// 创建分类
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { name, color } = req.body
    if (!name || !color) {
      res.status(400).json({ code: 400, message: '分类名称和颜色不能为空' })
      return
    }
    const maxSort = await prisma.category.aggregate({
      where: { userId: req.userId! },
      _max: { sortOrder: true },
    })
    const category = await prisma.category.create({
      data: {
        userId: req.userId!,
        name,
        color,
        sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
      },
    })
    res.json({ code: 200, data: category })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message })
  }
})

// 删除分类（级联删除任务，系统内置分类不可删除）
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const category = await prisma.category.findFirst({
      where: { id: Number(req.params.id), userId: req.userId! },
    })
    if (!category) {
      res.status(404).json({ code: 404, message: '分类不存在' })
      return
    }
    if (category.isSystem) {
      res.status(403).json({ code: 403, message: '系统内置分类不可删除' })
      return
    }
    await prisma.category.delete({ where: { id: Number(req.params.id) } })
    res.json({ code: 200, message: 'ok' })
  } catch (e: any) {
    res.status(500).json({ code: 500, message: e.message })
  }
})

export default router
