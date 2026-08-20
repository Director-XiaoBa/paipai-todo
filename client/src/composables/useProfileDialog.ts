import { ref } from 'vue'

// 全局控制"个人信息弹窗"的显示状态
// Sidebar 负责渲染弹窗，TopBar 头像下拉菜单触发显示
const showProfile = ref(false)

export function useProfileDialog() {
  function openProfile() {
    showProfile.value = true
  }

  function closeProfile() {
    showProfile.value = false
  }

  return { showProfile, openProfile, closeProfile }
}
