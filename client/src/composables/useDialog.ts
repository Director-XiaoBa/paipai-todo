import { ref } from 'vue'

// ===== 确认弹窗（替代浏览器 confirm）=====

interface ConfirmOptions {
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: 'danger' | 'warning' | 'info'
}

const visible = ref(false)
const options = ref<ConfirmOptions>({ message: '' })
let resolveFn: ((value: boolean) => void) | null = null

export function confirm(opts: ConfirmOptions | string): Promise<boolean> {
  if (typeof opts === 'string') opts = { message: opts }
  options.value = {
    title: opts.title ?? '确认操作',
    message: opts.message,
    confirmText: opts.confirmText ?? '确定',
    cancelText: opts.cancelText ?? '取消',
    type: opts.type ?? 'info',
  }
  visible.value = true
  return new Promise(resolve => { resolveFn = resolve })
}

function handleConfirm() {
  visible.value = false
  resolveFn?.(true)
  resolveFn = null
}

function handleCancel() {
  visible.value = false
  resolveFn?.(false)
  resolveFn = null
}

export function useConfirm() {
  return { visible, options, handleConfirm, handleCancel }
}

// ===== Toast 提示（替代浏览器 alert）=====

interface ToastItem {
  id: number
  message: string
  type: 'success' | 'error' | 'info'
}

const toasts = ref<ToastItem[]>([])
let toastId = 0

export function showToast(message: string, type: 'success' | 'error' | 'info' = 'error') {
  const id = ++toastId
  toasts.value.push({ id, message, type })
  setTimeout(() => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }, 3000)
}

export function useToast() {
  return { toasts }
}
