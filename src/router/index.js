import { createRouter, createWebHashHistory } from 'vue-router'
import { appStore, getRoleHome } from '../stores/appStore'
import LoginView from '../views/LoginView.vue'
import NotificationsView from '../views/NotificationsView.vue'
import StudentProjectsView from '../views/StudentProjectsView.vue'
import StudentOpportunityView from '../views/StudentOpportunityView.vue'
import StudentApplicationsView from '../views/StudentApplicationsView.vue'
import StudentInvitationsView from '../views/StudentInvitationsView.vue'
import StudentSupplementView from '../views/StudentSupplementView.vue'
import ManagedProjectsView from '../views/ManagedProjectsView.vue'
import ManagedProjectDetailView from '../views/ManagedProjectDetailView.vue'
import StudentProfileView from '../views/StudentProfileView.vue'
import RecruiterHomeView from '../views/RecruiterHomeView.vue'
import RecruiterProjectDetailView from '../views/RecruiterProjectDetailView.vue'
import RecruiterSupplementView from '../views/RecruiterSupplementView.vue'
import AdminDashboardView from '../views/admin/AdminDashboardView.vue'
import AdminChangeRequestsView from '../views/admin/AdminChangeRequestsView.vue'
import AdminSupplementView from '../views/admin/AdminSupplementView.vue'
import AdminVerifyView from '../views/admin/AdminVerifyView.vue'
import AdminAuditView from '../views/admin/AdminAuditView.vue'
import AdminDeliveriesView from '../views/admin/AdminDeliveriesView.vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { public: true, title: '登录' },
  },
  {
    path: '/notifications',
    name: 'notifications',
    component: NotificationsView,
    meta: { title: '消息通知', roles: ['student', 'recruiter', 'admin'] },
  },

  // Student routes (Steps 2 & 3)
  {
    path: '/student/home',
    redirect: '/student/projects',
  },
  {
    path: '/student/projects',
    name: 'student-projects',
    component: StudentProjectsView,
    meta: {
      role: 'student',
      title: '探索项目',
      fullBleed: true,
    },
  },
  {
    path: '/student/opportunity/:id',
    name: 'student-opportunity',
    component: StudentOpportunityView,
    meta: {
      role: 'student',
      title: '项目详情',
    },
  },
  {
    path: '/student/applications',
    name: 'student-applications',
    component: StudentApplicationsView,
    meta: {
      role: 'student',
      title: '我的投递',
    },
  },
  {
    path: '/student/invitations',
    name: 'student-invitations',
    component: StudentInvitationsView,
    meta: {
      role: 'student',
      title: '收到的邀约',
    },
  },
  {
    path: '/student/supplement',
    name: 'student-supplement',
    component: StudentSupplementView,
    meta: {
      role: 'student',
      title: '补录项目',
    },
  },
  {
    path: '/student/managed',
    name: 'student-managed',
    component: ManagedProjectsView,
    meta: {
      role: 'student',
      title: '负责的项目',
    },
  },
  {
    path: '/student/project/:id',
    name: 'student-managed-detail',
    component: ManagedProjectDetailView,
    meta: {
      role: 'student',
      title: '候选人查看',
    },
  },
  {
    path: '/student/profile',
    name: 'student-profile',
    component: StudentProfileView,
    meta: {
      role: 'student',
      title: '我的简历',
    },
  },

  // Recruiter routes (Step 4)
  {
    path: '/recruiter/home',
    name: 'recruiter-home',
    component: RecruiterHomeView,
    meta: {
      role: 'recruiter',
      title: '项目招募',
    },
  },
  {
    path: '/recruiter/project/:id',
    name: 'recruiter-project-detail',
    component: RecruiterProjectDetailView,
    meta: {
      role: 'recruiter',
      title: '项目管理与候选人筛选',
    },
  },
  {
    path: '/recruiter/supplement',
    name: 'recruiter-supplement',
    component: RecruiterSupplementView,
    meta: {
      role: 'recruiter',
      title: '补录邀约',
    },
  },
  {
    path: '/recruiter/managed',
    name: 'recruiter-managed',
    component: ManagedProjectsView,
    meta: {
      role: 'recruiter',
      title: '负责的项目',
    },
  },

  // Admin routes (Step 5)
  {
    path: '/admin/dashboard',
    name: 'admin-dashboard',
    component: AdminDashboardView,
    meta: {
      role: 'admin',
      title: '运行总览',
    },
  },
  {
    path: '/admin/change-requests',
    name: 'admin-change-requests',
    component: AdminChangeRequestsView,
    meta: {
      role: 'admin',
      title: '变更与延期审批',
    },
  },
  {
    path: '/admin/supplement',
    name: 'admin-supplement',
    component: AdminSupplementView,
    meta: {
      role: 'admin',
      title: '补录管理',
    },
  },
  {
    path: '/admin/verify',
    name: 'admin-verify',
    component: AdminVerifyView,
    meta: {
      role: 'admin',
      title: '学生核验',
    },
  },
  {
    path: '/admin/audit',
    name: 'admin-audit',
    component: AdminAuditView,
    meta: {
      role: 'admin',
      title: '审计记录',
    },
  },
  {
    path: '/admin/deliveries',
    name: 'admin-deliveries',
    component: AdminDeliveriesView,
    meta: {
      role: 'admin',
      title: '通知送达',
    },
  },

  {
    path: '/:pathMatch(.*)*',
    redirect: () => (appStore.user ? getRoleHome(appStore.user.role) : '/login'),
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  const user = appStore.user
  if (!user) {
    if (to.meta.public) return true
    return '/login'
  }

  if (to.path === '/login' || to.path === '/') {
    return getRoleHome(user.role)
  }

  if (to.meta.roles && !to.meta.roles.includes(user.role)) {
    return getRoleHome(user.role)
  }

  if (to.meta.role && to.meta.role !== user.role) {
    return getRoleHome(user.role)
  }

  return true
})

export default router
