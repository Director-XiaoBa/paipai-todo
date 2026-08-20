import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../utils/jwt'

export interface AuthRequest extends Request {
  userId?: number
  isAdmin?: boolean
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ code: 401, message: '未登录，请先登录' })
    return
  }

  try {
    const token = header.slice(7)
    const payload = verifyAccessToken(token)
    req.userId = payload.userId
    req.isAdmin = payload.isAdmin
    next()
  } catch {
    res.status(401).json({ code: 401, message: '登录已过期，请重新登录' })
  }
}
