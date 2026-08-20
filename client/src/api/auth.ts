import { apiClient } from './client'

interface CaptchaRes {
  token: string
  svg: string
}

interface AuthRes {
  accessToken: string
  refreshToken: string
  user: { id: number; username: string }
}

export const authApi = {
  async getCaptcha(): Promise<CaptchaRes> {
    const { data } = await apiClient.get('/auth/captcha')
    return data.data
  },

  async register(params: { username: string; password: string; captchaToken: string; captchaText: string }): Promise<AuthRes> {
    const { data } = await apiClient.post('/auth/register', params)
    return data.data
  },

  async login(params: { username: string; password: string; captchaToken: string; captchaText: string }): Promise<AuthRes> {
    const { data } = await apiClient.post('/auth/login', params)
    return data.data
  },

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const { data } = await apiClient.post('/auth/refresh', { refreshToken })
    return data.data
  },
}
