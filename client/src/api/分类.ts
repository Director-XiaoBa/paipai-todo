import { apiClient } from './client'
import type { Category } from '../stores/tasks'

export const categoriesApi = {
  async list(): Promise<Category[]> {
    const { data } = await apiClient.get('/categories')
    return data.data
  },

  async create(body: { name: string; color: string }): Promise<Category> {
    const { data } = await apiClient.post('/categories', body)
    return data.data
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/categories/${id}`)
  },
}
