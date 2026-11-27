<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  DEMO_ACCOUNTS,
  NAV_CONFIG,
  appStore,
  getRoleHome,
  logoutUser,
  quickSwitchAccount,
  unreadCount,
} from '../stores/appStore'
import NavIcon from '../components/NavIcon.vue'

const route = useRoute()
const router = useRouter()

const sidebarOpen = ref(false)
const switchOpen = ref(false)
const switchWrapRef = ref(null)

const user = computed(() => appStore.user)
const adminNav = computed(() => NAV_CONFIG.admin)

const formattedDate = computed(() => {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'Asia/Shanghai',
  }).format(new Date())
})

const currentTitle = computed(() => route.meta?.title || '运行总览')

watch(
  () => route.path,
  () => {
    sidebarOpen.value = false
  },
)

watch(sidebarOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

function handleSwitch(accountKey) {
  const nextUser = quickSwitchAccount(accountKey)
  switchOpen.value = false
  if (nextUser) {
    router.push(getRoleHome(nextUser.role))
  }
}

function handleLogout() {
  logoutUser()
  router.push('/login')
}

function handleOutsideClick(event) {
  if (switchWrapRef.value && !switchWrapRef.value.contains(event.target)) {
    switchOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', handleOutsideClick, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleOutsideClick, true)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="admin-shell">
    <div
      v-if="sidebarOpen"
      class="mobile-backdrop"
      aria-hidden="true"
      @click="sidebarOpen = false"
    ></div>

    <!-- Left Fixed Dark Sidebar -->
    <aside class="admin-sidebar" :class="{ open: sidebarOpen }" aria-label="管理员侧边栏">
      <div class="sidebar-top">
        <router-link to="/admin/dashboard" class="sidebar-brand">
          <span class="brand-icon">
            <NavIcon name="mark" :size="20" />
          </span>
          <div class="brand-text">
            <strong>互选平台</strong>
            <small>管理员端 · 计算机学院</small>
          </div>
        </router-link>
      </div>

      <div class="sidebar-section-label">管理工作台</div>
      <nav class="sidebar-nav">
        <router-link
          v-for="item in adminNav"
          :key="item.path"
          :to="item.path"
          class="sidebar-link"
          :class="{ active: route.path === item.path }"
        >
          <NavIcon :name="item.icon" :size="17" />
          <span>{{ item.label }}</span>
        </router-link>

        <hr class="sidebar-divider" />

        <router-link
          to="/notifications"
          class="sidebar-link"
          :class="{ active: route.path === '/notifications' }"
        >
          <NavIcon name="bell" :size="17" />
          <span>消息通知</span>
          <span v-if="unreadCount > 0" class="sidebar-badge">
            {{ unreadCount > 99 ? '99+' : unreadCount }}
          </span>
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <div class="admin-avatar" aria-hidden="true">
          {{ user?.name?.slice(0, 1) || '管' }}
        </div>
        <div class="admin-meta">
          <strong>{{ user?.name || '教学办' }}</strong>
          <small>管理员 · {{ user?.number }}</small>
        </div>
        <button
          type="button"
          class="sidebar-logout"
          title="退出登录"
          aria-label="退出登录"
          @click="handleLogout"
        >
          <NavIcon name="logout" :size="16" />
        </button>
      </div>
    </aside>

    <!-- Right Workspace Area -->
    <div class="admin-main-col">
      <header class="admin-topbar">
        <div class="topbar-left">
          <button
            type="button"
            class="mobile-menu-btn"
            aria-label="展开菜单"
            @click="sidebarOpen = !sidebarOpen"
          >
            <NavIcon name="menu" :size="19" />
          </button>
          <div class="breadcrumb">
            <span class="crumb-root">管理员端</span>
            <NavIcon name="chevron" :size="14" />
            <strong class="crumb-current">{{ currentTitle }}</strong>
          </div>
        </div>

        <div class="topbar-right">
          <span class="date-chip">
            <NavIcon name="calendar" :size="15" />
            <span>{{ formattedDate }}</span>
          </span>

          <div ref="switchWrapRef" class="switch-wrap">
            <button
              type="button"
              class="switch-btn"
              @click="switchOpen = !switchOpen"
            >
              <NavIcon name="switch" :size="14" />
              <span>切换身份</span>
            </button>

            <div v-if="switchOpen" class="switch-menu">
              <div class="switch-menu-head">演示身份快捷切换</div>
              <button
                v-for="acc in DEMO_ACCOUNTS"
                :key="acc.key"
                type="button"
                class="switch-option"
                :class="{
                  current:
                    user?.role === acc.role &&
                    user?.number === acc.number,
                }"
                @click="handleSwitch(acc.key)"
              >
                <span>{{ acc.label }}</span>
                <small>{{ acc.number }}</small>
              </button>
            </div>
          </div>

          <router-link
            to="/notifications"
            class="bell-btn"
            :aria-label="`消息通知，${unreadCount}条未读`"
            title="消息通知"
          >
            <NavIcon name="bell" :size="18" />
            <span v-if="unreadCount > 0" class="bell-dot"></span>
          </router-link>
        </div>
      </header>

      <main class="admin-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-shell {
  min-height: 100vh;
  display: flex;
}

.admin-sidebar {
  width: 232px;
  flex-shrink: 0;
  background-color: var(--sidebar-bg);
  background-image: radial-gradient(
    ellipse 240px 120px at 20% 0%,
    rgba(0, 190, 189, 0.22),
    transparent 75%
  );
  color: #ffffff;
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100dvh;
  overscroll-behavior: contain;
  z-index: 70;
}

.sidebar-top {
  padding: 18px 18px 14px;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: linear-gradient(135deg, #00d2d0, #009c9d);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-text strong {
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
}

.brand-text small {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.58);
  margin-top: 2px;
}

.sidebar-section-label {
  padding: 10px 18px 6px;
  font-size: 11px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.42);
  letter-spacing: 0.6px;
}

.sidebar-nav {
  flex: 1;
  padding: 4px 10px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sidebar-link {
  position: relative;
  height: 40px;
  padding: 0 12px;
  border-radius: 9px;
  color: rgba(255, 255, 255, 0.78);
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.sidebar-link:hover {
  background-color: rgba(255, 255, 255, 0.07);
  color: #ffffff;
}

.sidebar-link.active {
  background-color: rgba(0, 190, 189, 0.16);
  color: #00d2d0;
  font-weight: 600;
}

.sidebar-link.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background-color: var(--brand);
}

.sidebar-divider {
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  margin: 8px 6px;
}

.sidebar-badge {
  margin-left: auto;
  min-width: 20px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background-color: var(--danger);
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sidebar-footer {
  padding: 14px;
  margin: 10px;
  border-radius: 12px;
  background-color: rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  gap: 10px;
}

.admin-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #00bebd, #008c8d);
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.admin-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.admin-meta strong {
  font-size: 13px;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.admin-meta small {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.56);
}

.sidebar-logout {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.65);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 0.16s ease, background-color 0.16s ease;
}

.sidebar-logout:hover {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.12);
}

.admin-main-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.admin-topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  height: 56px;
  background-color: #ffffff;
  border-bottom: 1px solid #e9eef2;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  transform: translateZ(0);
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mobile-menu-btn {
  display: none;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  color: var(--text-primary);
  align-items: center;
  justify-content: center;
}

.mobile-menu-btn:hover {
  background-color: #f3f4f6;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.crumb-root {
  color: var(--text-muted);
}

.crumb-current {
  color: var(--text-primary);
  font-weight: 600;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.date-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-secondary);
}

.switch-wrap {
  position: relative;
}

.switch-btn {
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--brand-border);
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: background-color 0.16s ease;
}

.switch-btn:hover {
  background-color: #d7f3f3;
}

.switch-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 210px;
  background-color: #ffffff;
  border-radius: 12px;
  padding: 6px;
  border: 1px solid var(--border-light);
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.16);
  z-index: 80;
}

.switch-menu-head {
  padding: 6px 10px 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
}

.switch-option {
  width: 100%;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--text-primary);
}

.switch-option small {
  font-size: 11px;
  color: var(--text-muted);
}

.switch-option:hover {
  background-color: #f3fafa;
  color: var(--brand-dark);
}

.switch-option.current {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  font-weight: 600;
}

.bell-btn {
  position: relative;
  width: 34px;
  height: 34px;
  border-radius: 9px;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.bell-btn:hover {
  background-color: #f3fafa;
  color: var(--brand-dark);
}

.bell-dot {
  position: absolute;
  top: 7px;
  right: 7px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--danger);
  border: 1.5px solid #ffffff;
}

.admin-content {
  padding: 24px 28px 48px;
  max-width: 1240px;
  width: 100%;
}

.mobile-backdrop {
  display: none;
}

@media (max-width: 900px) {
  .mobile-menu-btn {
    display: inline-flex;
  }

  .date-chip {
    display: none;
  }

  .admin-topbar {
    padding: 0 16px;
  }

  .admin-content {
    padding: 20px 16px 40px;
  }

  .admin-sidebar {
    position: fixed;
    left: 0;
    top: 0;
    transform: translateX(-100%);
    transition: transform 0.22s ease;
  }

  .admin-sidebar.open {
    transform: translateX(0);
  }

  .mobile-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background-color: rgba(15, 23, 42, 0.45);
    z-index: 65;
  }
}
</style>
