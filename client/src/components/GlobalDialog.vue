<template>
  <Teleport to="body">
    <!-- 确认弹窗 -->
    <div v-if="visible" class="fixed inset-0 z-[999] flex items-center justify-center" @click.self="handleCancel">
      <div class="absolute inset-0 bg-black/30"></div>
      <div class="relative bg-white rounded-[14px] p-[24px] w-[340px]" style="box-shadow: 0 8px 32px rgba(0,0,0,0.15)">
        <div class="flex flex-col items-center text-center">
          <!-- 图标 -->
          <div
            class="w-[48px] h-[48px] rounded-full flex items-center justify-center mb-[12px]"
            :style="{ background: iconBg }"
          >
            <svg v-if="options.type === 'danger'" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" :stroke="iconColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <svg v-else-if="options.type === 'warning'" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" :stroke="iconColor" stroke-width="2"/>
              <path d="M12 8v4M12 16h.01" :stroke="iconColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" :stroke="iconColor" stroke-width="2"/>
              <path d="M12 16v-4M12 8h.01" :stroke="iconColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>

          <!-- 标题 -->
          <p class="text-[16px] font-semibold text-[#333] mb-[4px]">{{ options.title }}</p>
          <!-- 消息 -->
          <p class="text-[13px] text-[#999] mb-[20px] leading-relaxed">{{ options.message }}</p>

          <!-- 按钮 -->
          <div class="flex gap-[10px] w-full">
            <button
              class="flex-1 h-[38px] text-[14px] text-[#666] bg-[#f5f5f5] rounded-[8px] hover:bg-[#eee] transition-colors"
              @click="handleCancel"
            >{{ options.cancelText }}</button>
            <button
              class="flex-1 h-[38px] text-[14px] text-white rounded-[8px] transition-colors"
              :style="{ background: btnColor }"
              @click="handleConfirm"
            >{{ options.confirmText }}</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast 容器 -->
    <div class="fixed top-[20px] left-1/2 -translate-x-1/2 z-[1000] flex flex-col gap-[8px] pointer-events-none">
      <TransitionGroup name="toast">
        <div
          v-for="t in toastList"
          :key="t.id"
          class="px-[16px] py-[10px] rounded-[10px] text-[13px] text-white shadow-lg pointer-events-auto whitespace-nowrap"
          :style="{ background: toastBg(t.type) }"
        >{{ t.message }}</div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useConfirm, useToast } from '../composables/useDialog'

const { visible, options, handleConfirm, handleCancel } = useConfirm()
const { toasts } = useToast()

const toastList = computed(() => toasts.value)

const iconBg = computed(() => {
  if (options.value.type === 'danger') return '#fff0f0'
  if (options.value.type === 'warning') return '#fff8e6'
  return '#f0f3ff'
})

const iconColor = computed(() => {
  if (options.value.type === 'danger') return '#e57373'
  if (options.value.type === 'warning') return '#f5a623'
  return '#4b7bf5'
})

const btnColor = computed(() => {
  if (options.value.type === 'danger') return '#e57373'
  if (options.value.type === 'warning') return '#f5a623'
  return '#4b7bf5'
})

function toastBg(type: string) {
  if (type === 'success') return '#52c41a'
  if (type === 'error') return '#e57373'
  return '#4b7bf5'
}
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
