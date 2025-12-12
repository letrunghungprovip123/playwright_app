import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../store/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { left: 0, top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'Ecommerce',
      component: () => import('../views/Ecommerce.vue'),
      meta: { title: 'eCommerce Dashboard', requiresAuth: true },
    },
    {
      path: '/task',
      component: () => import('../views/TaskPage.vue'),
      meta: { title: 'Tasks', requiresAuth: true },

      children: [
        {
          path: '', // /task
          name: 'TaskList',
          component: () => import('../views/TaskListPage.vue'),
          meta: { title: 'Task List', requiresAuth: true },
        },
        {
          path: ':taskId/history', // /task/123/history
          name: 'TaskHistory',
          component: () => import('../views/TaskRunHistoryPage.vue'),
          meta: { title: 'Task History', requiresAuth: true },
        },
        {
          path: '/task-runs/:runId',
          name: 'TaskRunDetail',
          component: () => import('../views/TaskRunDetailPage.vue'),
          meta: { title: 'Run Detail', requiresAuth: true },
        },
      ],
    },
    {
      path: '/target-site',
      name: 'Target Site',
      component: () => import('../views/TargetSitesPage.vue'),
      meta: { title: 'Target Site', requiresAuth: true },
    },

    /* ============ Auth Pages ============ */
    {
      path: '/signin',
      name: 'Signin',
      component: () => import('../views/Auth/Signin.vue'),
      meta: { title: 'Signin', guest: true },
    },

    /* 404 fallback */
    {
      path: '/:pathMatch(.*)*',
      redirect: '/error-404',
    },
  ],
})

export default router

// 🔥 Route Guard: Check Token + Redirect Rules
router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  // set page title
  if (to.meta.title) {
    document.title = `Vue.js ${to.meta.title} | TailAdmin Dashboard`
  }

  if (to.meta.requiresAuth && !auth.token) {
    return next('/signin')
  }

  if (to.meta.guest && auth.token) {
    return next('/')
  }

  next()
})
