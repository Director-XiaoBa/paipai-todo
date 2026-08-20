import { ref } from 'vue'

/** 搜索聚焦触发器 — 侧边栏点"搜索"时 +1，MainContent watch 后聚焦输入框 */
export const searchFocusTrigger = ref(0)

export function triggerSearchFocus() {
  searchFocusTrigger.value++
}
