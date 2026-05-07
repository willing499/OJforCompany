import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { useUserStore } from '@/stores/modules/user'
import NotFoundView from '@/views/NotFoundView.vue'

const routes: Array<RouteRecordRaw> = [
    {
    path: '/',
    name: 'home',
    redirect: () => {
      const userStore = useUserStore()
      if (userStore.isAuthenticated) {
        return userStore.userInfo?.role === 'admin' ? '/admin' : '/contests'
      }
      return '/sign-in'
    },
  },
  {
    path: '/sign-in',
    name: 'sign-in',
    component: () => import('@/views/auth/SignInView.vue'),
  },
  // [Disabled] 禁用注册功能
  // {
  //   path: '/sign-up',
  //   name: 'sign-up',
  //   component: () => import('@/views/auth/SignUpView.vue'),
  // },
  // [Disabled] 禁用题库相关路由
  {
    path: '/problems',
    name: 'problems',
    component: () => import('@/views/problem/ProblemsView.vue'),
  },
  {
    path: '/problem/:id',
    name: 'problem-detail',
    component: () => import('@/views/problem/ProblemDetailView.vue'),
  },
  {
    path: '/contests',
    name: 'contests',
    component: () => import('@/views/contest/ContestsView.vue'),
  },
  {
    path: '/contest/:id',
    name: 'contest-detail',
    component: () => import('@/views/contest/ContestDetailView.vue'),
  },
  // [Disabled] 禁用讨论功能
  // {
  //   path: '/discuss',
  //   name: 'discuss',
  //   component: () => import('@/views/discuss/DiscussView.vue'),
  // },
  // {
  //   path: '/discuss/new',
  //   name: 'discuss-new',
  //   component: () => import('@/views/discuss/DiscussEditView.vue'),
  //   meta: { requiresAuth: true },
  // },
  // {
  //   path: '/discuss/:id',
  //   name: 'discuss-detail',
  //   component: () => import('@/views/discuss/DiscussDetailView.vue'),
  // },
  // {
  //   path: '/discuss/edit/:id?',
  //   name: 'discuss-edit',
  //   component: () => import('@/views/discuss/DiscussEditView.vue'),
  //   meta: { requiresAuth: true },
  // },
  // [Disabled] 禁用排名功能
  // {
  //   path: '/rank/:page?',
  //   name: 'rank',
  //   component: () => import('@/views/rank/RankView.vue'),
  // },
  {
    path: '/submissions',
    name: 'submissions',
    component: () => import('@/views/submission/SubmissionView.vue'),
    meta: {
      requiresAuth: true,
      requiresAdmin: true, // [Modified] 仅管理员可访问
    },
  },
  {
    path: '/submission/:id',
    name: 'submission-detail',
    component: () => import('@/views/submission/SubmissionDetailView.vue'),
    meta: {
      requiresAuth: true,
      requiresAdmin: true, // [Modified] 仅管理员可访问
    },
  },
  // [Disabled] 禁用群组功能
  // {
  //   path: '/groups',
  //   name: 'groups',
  //   component: () => import('@/views/group/GroupsView.vue'),
  // },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/views/user/components/UserProfile.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/user/:username',
    name: 'user-profile',
    component: () => import('@/views/user/UserProfileView.vue'),
    props: true,
  },
  {
    path: '/change-password',
    name: 'change-password',
    component: () => import('@/views/user/components/ChangePassword.vue'),
    meta: { requiresAuth: true },
  },
  // [Disabled] 禁用设置功能
  // {
  //   path: '/settings',
  //   name: 'settings',
  //   component: () => import('@/views/user/components/UserSettings.vue'),
  //   meta: { requiresAuth: true },
  // },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('@/views/admin/index.vue'),
    meta: {
      requiresAuth: true,
      requiresAdmin: true,
      hideFooter: true,
    },
    children: [
      {
        path: '',
        component: () => import('@/views/admin/dashboard/Index.vue'),
      },
      {
        path: 'problem/add',
        component: () => import('@/views/admin/problem/AddProblem.vue'),
      },
      {
        path: 'problem/add-exam',
        component: () => import('@/views/admin/problem/AddExamQuestion.vue'),
      },
      {
        path: 'problem/import-exam',
        component: () => import('@/views/admin/problem/ImportExamQuestions.vue'),
      },
      {
        path: 'problem/manage',
        component: () => import('@/views/admin/problem/ManageProblems.vue'),
      },
      {
        path: 'problem/detail/:id',
        component: () => import('@/views/admin/problem/AdminProblemDetail.vue'),
      },
      {
        path: 'problem/edit/:id',
        component: () => import('@/views/admin/problem/EditProblem.vue'),
      },
      {
        path: 'problem/data/:id',
        component: () => import('@/views/admin/problem/ManageData.vue'),
      },
      {
        path: 'contest/add',
        component: () => import('@/views/admin/contest/AddContest.vue'),
      },
      {
        path: 'contest/manage',
        component: () => import('@/views/admin/contest/ManageContests.vue'),
      },
      {
        path: 'contest/edit/:id',
        component: () => import('@/views/admin/contest/EditContest.vue'),
      },
      {
        path: 'contest/permissions/:id',
        component: () => import('@/views/admin/contest/ContestPermissions.vue'),
      },
      {
        path: 'users',
        component: () => import('@/views/admin/user/ManageUsers.vue'),
      },
      {
        path: 'users/:id',
        component: () => import('@/views/admin/user/AdminUserDetail.vue'),
      },
      {
        path: 'candidates',
        component: () => import('@/views/admin/user/CandidateAdmin.vue'),
      },
      {
        path: 'roles',
        component: () => import('@/views/admin/user/ManageRoles.vue'),
      },
      {
        path: 'problem/import-export',
        component: () => import('@/views/admin/problem/ImportExport.vue'),
      },
      {
        path: 'website/basic',
        component: () => import('@/views/admin/website/basic.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'devtools',
        component: () => import('@/views/admin/DevTools.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'monitor/review/:examId',
        component: () => import('@/views/admin/monitor/MonitorReview.vue'),
        meta: { requiresAdmin: true }
      },
    ],
  },
  {
    path: '/contest/:contestId/problem/:problemIndex',
    name: 'contest-problem',
    component: () => import('@/views/contest/ContestProblemView.vue'),
    meta: {
      hideFooter: true,
    },
    props: (route) => ({
      contestId: route.params.contestId,
      problemIndex: route.params.problemIndex,
    }),
  },
  {
    path: '/contest/:id/scores',
    name: 'contest-scores',
    component: () => import('@/views/contest/ContestScoresView.vue'),
    meta: {
      requiresAuth: true,
      requiresAdmin: true,
    },
  },
  // [Disabled] 禁用考试排名功能
  // {
  //   path: '/contest/:id/rank',
  //   name: 'contest-rank',
  //   component: () => import('@/views/contest/ContestRankView.vue'),
  // },
  // [Disabled] 禁用考试参与者功能
  // {
  //   path: '/contest/:id/participants',
  //   name: 'contest-participants',
  //   component: () => import('@/views/contest/ContestParticipantsView.vue'),
  // },
  // [Disabled] 禁用关于页面
  // {
  //   path: '/about',
  //   name: 'about',
  //   component: () => import('@/views/AboutView.vue'),
  // },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFoundView,
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()

  if (to.meta.requiresAdmin && userStore.userInfo?.role !== 'admin') {
    next('/')
    return
  }

  if (to.meta.requiresAuth && !userStore.isAuthenticated) {
    next({ name: 'sign-in', query: { redirect: to.fullPath } })
    return
  }

  // 检查用户是否已交卷（仅对普通用户）
  if (to.name === 'contest-problem' && userStore.userInfo?.role !== 'admin') {
    const contestId = to.params.id as string
    if (contestId) {
      try {
        const response = await fetch(`/api/contests/${contestId}`, {
          headers: { Authorization: `Bearer ${userStore.token}` }
        })
        const data = await response.json()
        if (data.code === 200 && data.data.userStatus === 'submitted') {
          // 已交卷，阻止进入题目页面，跳转到比赛详情页
          next({ name: 'contest-detail', params: { id: contestId } })
          return
        }
      } catch (e) {
        console.error('检查考试状态失败:', e)
      }
    }
  }

  next()
})

export default router
