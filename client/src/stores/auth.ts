import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '../api/auth'

interface User {
  id: number
  username: string
  isAdmin?: boolean
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)

  const isLoggedIn = computed(() => !!accessToken.value)
  const isAdmin = computed(() => user.value?.isAdmin ?? false)

  // 初始化：从 localStorage 恢复
  function init() {
    const stored = localStorage.getItem('auth')
    if (stored) {
      try {
        const data = JSON.parse(stored)
        user.value = data.user
        accessToken.value = data.accessToken
        refreshToken.value = data.refreshToken
      } catch {
        clear()
      }
    }
  }

  function save() {
    localStorage.setItem('auth', JSON.stringify({
      user: user.value,
      accessToken: accessToken.value,
      refreshToken: refreshToken.value,
    }))
  }

  function clear() {
    user.value = null
    accessToken.value = null
    refreshToken.value = null
    localStorage.removeItem('auth')
  }

  async function login(username: string, password: string, captchaToken: string, captchaText: string) {
    const res = await authApi.login({ username, password, captchaToken, captchaText })
    user.value = res.user
    accessToken.value = res.accessToken
    refreshToken.value = res.refreshToken
    save()
  }

  async function register(username: string, password: string, captchaToken: string, captchaText: string) {
    const res = await authApi.register({ username, password, captchaToken, captchaText })
    user.value = res.user
    accessToken.value = res.accessToken
    refreshToken.value = res.refreshToken
    save()
  }

  function logout() {
    clear()
  }

  // Token 刷新——axios 拦截器调用
  async function tryRefreshToken(): Promise<boolean> {
    if (!refreshToken.value) return false
    try {
      const res = await authApi.refresh(refreshToken.value)
      accessToken.value = res.accessToken
      refreshToken.value = res.refreshToken
      save()
      return true
    } catch {
      clear()
      return false
    }
  }

  return { user, accessToken, refreshToken, isLoggedIn, isAdmin, init, login, register, logout, tryRefreshToken }
})
