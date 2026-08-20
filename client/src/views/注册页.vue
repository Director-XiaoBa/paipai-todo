<template>
  <div class="w-screen h-screen flex items-center justify-center bg-[#EDEEF5]" style="font-family: 'Inter', sans-serif">
    <div class="w-[380px] bg-white rounded-[16px] p-[36px]" style="box-shadow: var(--shadow-card)">
      <!-- Logo -->
      <div class="text-center mb-[28px]">
        <span class="text-[24px] font-bold whitespace-nowrap"
              style="font-family: 'ZCOOL KuaiLe', cursive; background: linear-gradient(135deg, #4b7bf5, #8364f0); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
          派派待办清单✨
        </span>
      </div>

      <!-- 错误提示（固定高度占位，避免出现/消失导致页面抖动） -->
      <div class="min-h-[42px] mb-[16px]">
        <div v-if="errorMsg" class="px-[14px] py-[10px] bg-[#FFF0F0] border border-[#FFD0D0] rounded-[8px] text-[13px] text-[#e53e3e] transition-opacity duration-150" :class="errorMsg ? 'opacity-100' : 'opacity-0'">
          {{ errorMsg }}
        </div>
      </div>

      <!-- 表单 -->
      <form @submit.prevent="handleRegister" class="flex flex-col gap-[16px]">
        <div>
          <label class="block text-[13px] text-[#666] mb-[6px]">用户名</label>
          <input
            v-model="username"
            type="text"
            placeholder="请输入用户名"
            class="w-full h-[42px] px-[14px] border border-[#E0DDFB] rounded-[10px] text-[14px] outline-none focus:border-[var(--color-primary)] transition-colors"
          />
        </div>

        <div>
          <label class="block text-[13px] text-[#666] mb-[6px]">密码</label>
          <input
            v-model="password"
            type="password"
            placeholder="至少6位"
            class="w-full h-[42px] px-[14px] border border-[#E0DDFB] rounded-[10px] text-[14px] outline-none focus:border-[var(--color-primary)] transition-colors"
          />
        </div>

        <!-- SVG 验证码 -->
        <div>
          <label class="block text-[13px] text-[#666] mb-[6px]">人机验证</label>
          <div class="flex items-center gap-[10px]">
            <input
              v-model="captchaText"
              type="text"
              placeholder="请输入计算结果"
              class="flex-1 min-w-0 h-[42px] px-[14px] border border-[#E0DDFB] rounded-[10px] text-[14px] outline-none focus:border-[var(--color-primary)] transition-colors"
              @keydown.enter.prevent="handleRegister"
            />
            <div
              class="flex-1 min-w-0 h-[42px] rounded-[10px] border border-[#E0DDFB] overflow-hidden cursor-pointer flex items-center justify-center bg-[#f0f3ff]"
              @click="refreshCaptcha"
              title="点击刷新验证码"
            >
              <div v-if="captchaLoading" class="text-[12px] text-[#aaa]">加载中...</div>
              <div v-else v-html="captchaSvg" class="captcha-svg w-full h-full flex items-center justify-center"></div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full h-[44px] bg-[var(--color-primary)] text-white rounded-[10px] text-[15px] font-semibold hover:bg-[#3d6de0] transition-colors disabled:opacity-50 mt-[4px]"
        >
          {{ loading ? '注册中...' : '注 册' }}
        </button>
      </form>

      <!-- 底部链接 -->
      <p class="text-center mt-[20px] text-[13px] text-[#999]">
        已有账号？<router-link to="/login" class="text-[var(--color-primary)] hover:underline">去登录</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { authApi } from '../api/auth'

const router = useRouter()
const authStore = useAuthStore()

const username = ref('')
const password = ref('')
const captchaText = ref('')
const captchaToken = ref('')
const captchaSvg = ref('')
const captchaLoading = ref(false)
const errorMsg = ref('')
const loading = ref(false)

async function refreshCaptcha() {
  captchaLoading.value = true
  captchaText.value = ''
  try {
    const res = await authApi.getCaptcha()
    captchaToken.value = res.token
    captchaSvg.value = res.svg
  } catch {
    errorMsg.value = '获取验证码失败，请重试'
  } finally {
    captchaLoading.value = false
  }
}

async function handleRegister() {
  // 不清空 errorMsg，避免提示框消失再出现导致页面抖动
  if (!username.value || !password.value) {
    errorMsg.value = '请输入用户名和密码'
    return
  }
  if (password.value.length < 6) {
    errorMsg.value = '密码长度不能少于6位'
    return
  }
  if (!captchaText.value) {
    errorMsg.value = '请输入验证码'
    return
  }
  loading.value = true
  try {
    await authStore.register(username.value, password.value, captchaToken.value, captchaText.value)
    router.push('/home')
  } catch (e: any) {
    errorMsg.value = e.response?.data?.message || '注册失败，请重试'
    refreshCaptcha()
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  refreshCaptcha()
})
</script>

<style scoped>
.captcha-svg :deep(svg) {
  width: 100% !important;
  height: 100% !important;
}
</style>
