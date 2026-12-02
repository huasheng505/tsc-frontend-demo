import { createRouter, createWebHashHistory } from 'vue-router'
import { appStore, getRoleHome } from '../stores/appStore'
import LoginView from '../views/LoginView.vue'
import NotificationsView from '../views/NotificationsView.vue'
import StudentProjectsView from '../views/StudentProjectsView.vue'
import StudentOpportunityView from '../views/StudentOpportunityView.vue'
import StudentApplicationsView from '../views/StudentApplicationsView.vue'
import ManagedProjectsView from '../views/ManagedProjectsView.vue'
import StudentProfileView from '../views/StudentProfileView.vue'
import RecruiterHomeView from '../views/RecruiterHomeView.vue'
import RecruiterProjectDetailView from '../views/RecruiterProjectDetailView.vue'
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
    meta: { title: '消息通知', roles: ['student', 'teacher', 'admin'] },
  },

  // Unified User Portal routes (Student & Teacher with role-based permissions)
  {
    path: '/projects',
    name: 'explore-projects',
    component: StudentProjectsView,
    meta: {
      roles: ['student', 'teacher'],
      title: '探索项目',
      fullBleed: true,
    },
  },
  {
    path: '/opportunity/:id',
    name: 'opportunity-detail',
    component: StudentOpportunityView,
    meta: {
      roles: ['student', 'teacher'],
      title: '项目详情',
    },
  },
  {
    path: '/publish',
    name: 'publish-project',
    component: RecruiterHomeView,
    meta: {
      roles: ['student', 'teacher'],
      title: '项目招募',
    },
  },
  {
    path: '/managed',
    name: 'managed-projects',
    component: ManagedProjectsView,
    meta: {
      roles: ['student', 'teacher'],
      title: '负责的项目',
    },
  },
  {
    path: '/managed/:id',
    name: 'managed-project-detail',
    component: RecruiterProjectDetailView,
    meta: {
      roles: ['student', 'teacher'],
      title: '项目管理与成员筛选',
    },
  },

  // Student-only routes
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
    path: '/student/profile',
    name: 'student-profile',
    component: StudentProfileView,
    meta: {
      role: 'student',
      title: '我的简历',
    },
  },

  // Legacy path redirects for bookmark/link compatibility
  { path: '/student/home', redirect: '/projects' },
  { path: '/student/projects', redirect: '/projects' },
  { path: '/student/opportunity/:id', redirect: (to) => `/opportunity/${to.params.id}` },
  { path: '/student/supplement', redirect: '/projects' },
  { path: '/student/invitations', redirect: '/student/applications' },
  { path: '/student/managed', redirect: '/managed' },
  { path: '/student/project/:id', redirect: (to) => `/managed/${to.params.id}` },
  { path: '/recruiter/home', redirect: '/publish' },
  { path: '/recruiter/managed', redirect: '/managed' },
  { path: '/recruiter/supplement', redirect: '/managed' },
  { path: '/recruiter/project/:id', redirect: (to) => `/managed/${to.params.id}` },

  // Admin routes (kept untouched)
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
