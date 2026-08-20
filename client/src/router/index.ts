import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory('/paipai-todo/'),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/登录页.vue'),
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/注册页.vue'),
    },
    {
      path: '/home',
      name: 'home',
      component: () => import('../views/主页.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/admin/quotes',
      name: 'admin-quotes',
      component: () => import('../views/语录管理页.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/',
      redirect: '/home',
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore()
  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    next('/login')
  } else if ((to.path === '/login' || to.path === '/register') && authStore.isLoggedIn) {
    next('/home')
  } else if (to.meta.requiresAdmin && !authStore.isAdmin) {
    next('/home')
  } else {
    next()
  }
})

export default router
