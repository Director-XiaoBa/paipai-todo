import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// 获取配置值
export async function getConfig(key: string): Promise<string | null> {
  const record = await prisma.appConfig.findUnique({ where: { key } })
  return record?.value || null
}

// 设置配置值
export async function setConfig(key: string, value: string) {
  return prisma.appConfig.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  })
}
