import 'dotenv/config'
import app from './app'

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`🚀 派派待办清单 - 服务已启动: http://localhost:${PORT}`)
})
