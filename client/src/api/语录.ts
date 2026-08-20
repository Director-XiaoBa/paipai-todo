import { apiClient } from './client'

export interface Quote {
  id: number
  text: string
  author: string
  enabled: boolean
  createdAt?: string
  updatedAt?: string
}

export const quoteApi = {
  // 获取今日语录（公开）
  async getToday(): Promise<Quote> {
    const res = await apiClient.get('/quotes/today')
    return res.data.data
  },

  // 获取全部语录（管理员）
  async getAll(): Promise<Quote[]> {
    const res = await apiClient.get('/quotes/all')
    return res.data.data
  },

  // 创建语录（管理员）
  async create(text: string, author: string = ''): Promise<Quote> {
    const res = await apiClient.post('/quotes', { text, author })
    return res.data.data
  },

  // 更新语录（管理员）
  async update(id: number, data: { text?: string; author?: string; enabled?: boolean }): Promise<Quote> {
    const res = await apiClient.put(`/quotes/${id}`, data)
    return res.data.data
  },

  // 删除语录（管理员）
  async remove(id: number): Promise<void> {
    await apiClient.delete(`/quotes/${id}`)
  },
}
