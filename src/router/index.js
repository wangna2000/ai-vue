import { createRouter, createWebHistory  } from "vue-router";
import fixedLayout from "@/components/fixedLayout.vue";
import authLayout from "@/components/authLayout.vue";
import frontendLayout from "@/components/frontendLayout.vue";
const frontendList = [{
  path: '/',
  name: 'frontend',
  component: frontendLayout,
  children: [
    {
      path: '',
      name: 'home',
      component: () => import('@/views/home.vue'),
    },
    {
      path: 'consultation',
      name: 'consultation',
      component: () => import('@/views/consultation.vue'),
    },
    {
      path: 'emotionLog',
      name: 'emotionLog',
      component: () => import('@/views/emotionLog.vue'),
    },
    {
      path: 'knowledgeBase',
      name: 'knowledgeBase',
      component: () => import('@/views/knowledgeBase.vue'),
    },
    {
      path: 'knowledgeBase/articleDetail/:id',
      name: 'articleDetail',
      component: () => import('@/views/articleDetail.vue'),
    },
  ]
}]
const backRouterList = [
  {
    path: '/back',
    name: 'back',
    redirect: '/back/dataAnalysis',
    component: fixedLayout,
    children: [
      {
        path: 'dataAnalysis',
        name: 'dataAnalysis',
        component: () => import('@/views/dataAnalysis.vue'),
        meta: {
          title: '数据分析',
          icon: 'PieChart'
        }
      },
      {
        path: 'knowledgeArticle',
        name: 'knowledgeArticle',
        component: () => import('@/views/knowledgeArticle.vue'),
        meta: {
          title: '知识文章',
          icon: 'Document'
        }
      },
      {
        path: 'consultationRecord',
        name: 'consultationRecord',
        component: () => import('@/views/consultationRecord.vue'),
        meta: {
          title: '咨询记录',
          icon: 'ChatLineRound'
        }
      },
      {
        path: 'moodJournal',
        name: 'moodJournal',
        component: () => import('@/views/moodJournal.vue'),
        meta: {
          title: '情绪日志',
          icon: 'Notebook'
        }
      }
    ]
  },
  {
    path: '/auth',
    name: 'auth',
    redirect: '/auth/login',
    component: authLayout,
    children: [
      {
        path: 'login',
        name: 'login',
        component: () => import('@/views/login.vue'),
        meta: {
          title: '登录',
          icon: 'Login'
        }
      },
      {
        path: 'register',
        name: 'register',
        component: () => import('@/views/register.vue'),
        meta: {
          title: '注册',
          icon: 'Register'
        }
      }
    ]
  },
]
const router = createRouter({
  history: createWebHistory(),
  routes: [...frontendList, ...backRouterList]
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (token) {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'))
    //后台用户
    if (userInfo.userType === 2) {
      if (to.path.startsWith('/back')) {
        next()
      } else {
        next('/back/dataAnalysis')
      }
      //用户端
    } else if (userInfo.userType === 1){
      if (to.path.startsWith('/back') || to.path.startsWith('/auth')) {
        next('/')
      } else {
        next()
      }
    }
  } else {
    // 后台用户未登录 只能去登录页
    if (to.path.startsWith('/back')) {
      next('/auth/login')
    } else {
      next()
    }
  }
})

export default router