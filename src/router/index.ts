import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'
import { useUserStore } from '../stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// 需要登录的页面
const protectedRoutes = ['Checkout']

// 全局前置守卫：页面加载前检查用户登录状态
router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()

  // 如果访问受保护页面且未登录，重定向到首页
  if (protectedRoutes.includes(to.name as string) && !userStore.isLoggedIn) {
    alert('请先登录')
    next('/user')
  } else {
    next()
  }
})

// 全局后置守卫：页面切换后自动滚动到顶部
router.afterEach(() => {
  window.scrollTo(0, 0)
})

export default router
