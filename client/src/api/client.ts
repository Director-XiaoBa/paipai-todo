import axios from 'axios'
import { useAuthStore } from '../stores/auth'
import router from '../router'

export const apiClient = axios.create({
  baseURL: '/paipai-todo/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// 请求拦截器：自动附加 JWT
apiClient.interceptors.request.use((config) => {
  const authStore = useAuthStore()
  if (authStore.accessToken) {
    config.headers.Authorization = `Bearer ${authStore.accessToken}`
  }
  return config
})

// 响应拦截器：401 自动刷新 Token
let isRefreshing = false
let pendingQueue: Array<{ resolve: Function; reject: Function }> = []

function processQueue(error: any = null) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error)
    else resolve(true)
  })
  pendingQueue = []
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject })
      }).then(() => apiClient(originalRequest))
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const authStore = useAuthStore()
      const ok = await authStore.tryRefreshToken()
      if (ok) {
        processQueue()
        originalRequest.headers.Authorization = `Bearer ${authStore.accessToken}`
        return apiClient(originalRequest)
      } else {
        authStore.logout()
        router.push('/login')
        return Promise.reject(error)
      }
    } catch {
      const authStore = useAuthStore()
      authStore.logout()
      router.push('/login')
      processQueue(error)
      return Promise.reject(error)
    } finally {
      isRefreshing = false
    }
  }
)
