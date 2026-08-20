<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-[999] flex items-center justify-center" @click.self="$emit('close')">
      <div class="absolute inset-0 bg-black/30"></div>
      <div class="relative bg-white rounded-[14px] w-[420px] flex flex-col" style="box-shadow: 0 8px 32px rgba(0,0,0,0.15)">
        <!-- 标题 -->
        <div class="flex items-center justify-between px-[20px] py-[16px] border-b border-[#eee]">
          <div class="flex items-center gap-[8px]">
            <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
              <path d="M9 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" stroke="#4b7bf5" stroke-width="1.4"/>
              <path d="M14.5 9c0-.34-.04-.67-.1-.99l1.6-1.24-1.5-2.6-1.9.77c-.5-.38-1.07-.68-1.68-.88L10.5 2.5h-3l-.42 1.56c-.61.2-1.18.5-1.68.88l-1.9-.77-1.5 2.6 1.6 1.24A5.5 5.5 0 0 0 3.5 9c0 .34.04.67.1.99l-1.6 1.24 1.5 2.6 1.9-.77c.5.38 1.07.68 1.68.88L7.5 15.5h3l.42-1.56c.61-.2 1.18-.5 1.68-.88l1.9.77 1.5-2.6-1.6-1.24c.06-.32.1-.65.1-.99z" stroke="#4b7bf5" stroke-width="1.4" fill="none"/>
            </svg>
            <span class="text-[16px] font-semibold text-[#333]">设置</span>
          </div>
          <button class="w-[28px] h-[28px] flex items-center justify-center rounded-full hover:bg-[#f5f5f5]" @click="$emit('close')">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 3l8 8M11 3l-8 8" stroke="#888" stroke-width="1.5" stroke-linecap="round"/></svg>
          </button>
        </div>

        <!-- 内容 -->
        <div class="px-[20px] py-[16px] flex flex-col gap-[20px] overflow-y-auto" style="max-height: 60vh">
          <!-- 默认优先级 -->
          <div>
            <p class="text-[13px] font-semibold text-[#333] mb-[8px]">默认优先级</p>
            <div class="flex items-center gap-[8px]">
              <button
                v-for="p in priorities"
                :key="p.value"
                class="h-[34px] px-[14px] text-[13px] rounded-[8px] border transition-all"
                :class="settings.defaultPriority === p.value
                  ? 'border-[var(--color-primary)] bg-[#f0f3ff] text-[var(--color-primary)] font-medium'
                  : 'border-[#E0DDFB] text-[#666] hover:border-[var(--color-primary)]'"
                @click="settings.defaultPriority = p.value"
              >{{ p.emoji }} {{ p.label }}</button>
            </div>
          </div>

          <!-- 默认排序模式 -->
          <div>
            <p class="text-[13px] font-semibold text-[#333] mb-[8px]">默认排序模式</p>
            <div class="flex items-center gap-[8px]">
              <button
                v-for="m in sortModes"
                :key="m.value"
                class="h-[34px] px-[14px] text-[13px] rounded-[8px] border transition-all"
                :class="settings.defaultSortMode === m.value
                  ? 'border-[var(--color-primary)] bg-[#f0f3ff] text-[var(--color-primary)] font-medium'
                  : 'border-[#E0DDFB] text-[#666] hover:border-[var(--color-primary)]'"
                @click="settings.defaultSortMode = m.value"
              >{{ m.label }}</button>
            </div>
          </div>

          <!-- 主题色 -->
          <div>
            <p class="text-[13px] font-semibold text-[#333] mb-[8px]">主题色</p>
            <div class="flex items-center gap-[10px]">
              <button
                v-for="c in accentColors"
                :key="c.value"
                class="w-[32px] h-[32px] rounded-full transition-all relative"
                :class="settings.accentColor === c.value ? 'ring-2 ring-offset-2 scale-110' : 'hover:scale-110'"
                :style="{ backgroundColor: c.value, '--tw-ring-color': c.value }"
                @click="setAccentColor(c.value)"
              >
                <svg v-if="settings.accentColor === c.value" class="absolute inset-0 m-auto w-[14px] h-[14px]" viewBox="0 0 14 14" fill="none">
                  <path d="M3 7l3 3L11 4" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- 默认截止时间 -->
          <div>
            <p class="text-[13px] font-semibold text-[#333] mb-[8px]">新建任务默认截止时间</p>
            <div class="flex items-center gap-[8px]">
              <button
                v-for="t in defaultTimes"
                :key="t.value"
                class="h-[34px] px-[14px] text-[13px] rounded-[8px] border transition-all"
                :class="settings.defaultDueTime === t.value
                  ? 'border-[var(--color-primary)] bg-[#f0f3ff] text-[var(--color-primary)] font-medium'
                  : 'border-[#E0DDFB] text-[#666] hover:border-[var(--color-primary)]'"
                @click="settings.defaultDueTime = t.value"
              >{{ t.label }}</button>
            </div>
          </div>
        </div>

        <!-- 底部按钮 -->
        <div class="px-[20px] py-[12px] border-t border-[#eee] flex justify-end gap-[8px]">
          <button class="h-[36px] px-[16px] text-[13px] text-[#666] bg-[#f5f5f5] rounded-[8px] hover:bg-[#eee] transition-colors" @click="$emit('close')">取消</button>
          <button class="h-[36px] px-[16px] text-[13px] text-white bg-[var(--color-primary)] rounded-[8px] hover:bg-[#3d6de0] transition-colors" @click="save">保存设置</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { showToast } from '../composables/useDialog'

const emit = defineEmits<{ close: [] }>()

interface Settings {
  defaultPriority: number
  defaultSortMode: string
  accentColor: string
  defaultDueTime: string
}

function readSettings(): Settings {
  const stored = localStorage.getItem('paipai_settings')
  if (stored) {
    try { return JSON.parse(stored) } catch {}
  }
  return { defaultPriority: 0, defaultSortMode: 'default', accentColor: '#4b7bf5', defaultDueTime: 'today18' }
}

const settings = reactive<Settings>(readSettings())

const priorities = [
  { value: 0, label: '低', emoji: '🔹' },
  { value: 1, label: '中', emoji: '🔶' },
  { value: 2, label: '高', emoji: '🔥' },
]

const sortModes = [
  { value: 'default', label: '默认' },
  { value: 'priority', label: '优先级' },
  { value: 'dueDate', label: '截止' },
  { value: 'manual', label: '手动' },
]

const accentColors = [
  { value: '#4b7bf5', name: '蓝色' },
  { value: '#805ad5', name: '紫色' },
  { value: '#38a169', name: '绿色' },
  { value: '#e53e3e', name: '红色' },
  { value: '#dd6b20', name: '橙色' },
  { value: '#319795', name: '青色' },
]

const defaultTimes = [
  { value: 'today18', label: '今天 18:00' },
  { value: 'tomorrow09', label: '明天 09:00' },
  { value: 'none', label: '不设置' },
]

function setAccentColor(color: string) {
  settings.accentColor = color
  // 即时预览
  document.documentElement.style.setProperty('--color-primary', color)
}

function save() {
  localStorage.setItem('paipai_settings', JSON.stringify(settings))
  // 应用主题色
  document.documentElement.style.setProperty('--color-primary', settings.accentColor)
  showToast('设置已保存', 'success')
  emit('close')
}
</script>
