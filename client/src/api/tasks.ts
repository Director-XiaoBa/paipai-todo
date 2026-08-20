import { apiClient } from './client'
import type { Task, Subtask } from '../stores/tasks'

export const tasksApi = {
  async list(params?: { categoryId?: number; priority?: number; view?: string; keyword?: string }): Promise<Task[]> {
    const { data } = await apiClient.get('/tasks', { params })
    return data.data
  },

  async create(body: { text: string; categoryId: number; priority?: number; dueDate?: string | null }): Promise<Task> {
    const { data } = await apiClient.post('/tasks', body)
    return data.data
  },

  async update(id: number, body: Partial<Task>): Promise<Task> {
    const { data } = await apiClient.put(`/tasks/${id}`, body)
    return data.data
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/tasks/${id}`)
  },

  async stats(): Promise<any> {
    const { data } = await apiClient.get('/stats')
    return data.data
  },

  async addSubtask(taskId: number, text: string): Promise<Subtask> {
    const { data } = await apiClient.post(`/tasks/${taskId}/subtasks`, { text })
    return data.data
  },

  async updateSubtask(taskId: number, subId: number, body: { done?: boolean; text?: string }): Promise<Subtask> {
    const { data } = await apiClient.put(`/tasks/${taskId}/subtasks/${subId}`, body)
    return data.data
  },

  async deleteSubtask(taskId: number, subId: number): Promise<void> {
    await apiClient.delete(`/tasks/${taskId}/subtasks/${subId}`)
  },

  // 回收箱
  async listTrash(): Promise<Task[]> {
    const { data } = await apiClient.get('/tasks/trash/list')
    return data.data
  },

  async restoreTask(id: number): Promise<Task> {
    const { data } = await apiClient.post(`/tasks/trash/${id}/restore`)
    return data.data
  },

  async permanentDelete(id: number): Promise<void> {
    await apiClient.delete(`/tasks/trash/${id}/permanent`)
  },

  async emptyTrash(): Promise<void> {
    await apiClient.delete('/tasks/trash/empty')
  },

  async batchUpdate(taskIds: number[], data: { done?: boolean; categoryId?: number }): Promise<void> {
    await apiClient.post('/tasks/batch/update', { taskIds, ...data })
  },

  async batchDelete(taskIds: number[]): Promise<void> {
    await apiClient.post('/tasks/batch/delete', { taskIds })
  },

  async reorder(items: { id: number; sortOrder: number }[]): Promise<void> {
    await apiClient.post('/tasks/batch/reorder', { items })
  },
}
