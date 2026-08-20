import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth'
import taskRoutes from './routes/tasks'
import categoryRoutes from './routes/分类'
import statsRoutes from './routes/统计'
import { errorHandler } from './middleware/错误处理'

import quoteRoutes from './routes/语录'
import configRoutes from './routes/配置'

const app = express()

app.use(cors())
app.use(express.json())

// 路由
app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/quotes', quoteRoutes)
app.use('/api/config', configRoutes)

// 全局错误处理
app.use(errorHandler)

export default app
