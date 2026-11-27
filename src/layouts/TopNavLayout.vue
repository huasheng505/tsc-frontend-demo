<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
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

const switchOpen = ref(false)
const switchWrapRef = ref(null)

const user = computed(() => appStore.user)
const navItems = computed(() => NAV_CONFIG[user.value?.role] || [])

const roleTag = computed(() => {
  if (!user.value) return ''
  if (user.value.role === 'student') return '学生端'
  if (user.value.role === 'recruiter') {
    return user.value.recruiter_kind === 'leader' ? '负责人端' : '教师端'
  }
  return '管理端'
})

function isNavActive(itemPath) {
  if (route.path === itemPath) return true
  if (itemPath === '/student/projects' && route.path.startsWith('/student/opportunity/')) return true
  if (itemPath === '/student/managed' && route.path.startsWith('/student/project/')) return true
  if (itemPath === '/recruiter/home' && route.path.startsWith('/recruiter/project/')) return true
  return false
}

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
})
</script>

<template>
  <div class="top-shell">
    <header class="boss-header">
      <div class="header-inner">
        <div class="header-left">
          <router-link :to="getRoleHome(user?.role)" class="brand-link">
            <span class="brand-main">互选平台</span>
            <span class="role-badge">{{ roleTag }}</span>
          </router-link>

          <nav class="top-nav" aria-label="主导航">
            <router-link
              v-for="item in navItems"
              :key="item.path"
              :to="item.path"
              class="nav-item"
              :class="{ active: isNavActive(item.path) }"
            >
              {{ item.label }}
            </router-link>
          </nav>
        </div>

        <div class="header-right">
          <!-- Quick Demo Account Switcher -->
          <div ref="switchWrapRef" class="switch-wrap">
            <button
              type="button"
              class="switch-trigger"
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

          <!-- Notifications -->
          <router-link
            to="/notifications"
            class="msg-link"
            :class="{ active: route.path === '/notifications' }"
          >
            <span>消息</span>
            <span v-if="unreadCount > 0" class="unread-pill">
              {{ unreadCount > 99 ? '99+' : unreadCount }}
            </span>
          </router-link>

          <!-- User Profile & Logout -->
          <div class="user-chip">
            <span class="user-avatar" aria-hidden="true">
              {{ user?.name?.slice(0, 1) || 'U' }}
            </span>
            <span class="user-name">{{ user?.name }}</span>
          </div>

          <button
            type="button"
            class="logout-btn"
            title="退出登录"
            @click="handleLogout"
          >
            退出
          </button>
        </div>
      </div>
    </header>

    <main class="shell-main" :class="{ 'full-bleed': route.meta?.fullBleed }">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.top-shell {
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: clip;
}

.boss-header {
  position: sticky;
  top: 0;
  z-index: 60;
  width: 100%;
  height: 56px;
  background-color: var(--header-bg);
  background-image: radial-gradient(
    ellipse 360px 90px at 14% 0%,
    rgba(0, 190, 189, 0.25),
    transparent 70%
  );
  color: #ffffff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.14);
  transform: translateZ(0);
}

.header-inner {
  max-width: 1200px;
  height: 100%;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;
  min-width: 0;
  height: 100%;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.brand-main {
  font-size: 19px;
  font-weight: 800;
  color: #00d2d0;
  letter-spacing: 0.4px;
}

.role-badge {
  font-size: 11px;
  font-weight: 500;
  color: #00d2d0;
  background-color: rgba(0, 190, 189, 0.16);
  border: 1px solid rgba(0, 190, 189, 0.32);
  padding: 1px 7px;
  border-radius: 999px;
}

.top-nav {
  display: flex;
  align-items: center;
  gap: 18px;
  height: 100%;
  overflow-x: auto;
  scrollbar-width: none;
}

.top-nav::-webkit-scrollbar {
  display: none;
}

.nav-item {
  position: relative;
  height: 100%;
  display: inline-flex;
  align-items: center;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;
  transition: color 0.18s ease;
}

.nav-item:hover,
.nav-item.active {
  color: var(--brand);
}

.nav-item.active {
  font-weight: 600;
}

.nav-item.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2.5px;
  border-radius: 2px 2px 0 0;
  background-color: var(--brand);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
}

.switch-wrap {
  position: relative;
}

.switch-trigger {
  height: 30px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background-color: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.9);
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: border-color 0.18s ease, background-color 0.18s ease;
}

.switch-trigger:hover {
  border-color: var(--brand);
  background-color: rgba(0, 190, 189, 0.14);
}

.switch-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 210px;
  background-color: #ffffff;
  color: var(--text-primary);
  border-radius: 12px;
  padding: 6px;
  border: 1px solid var(--border-light);
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.18);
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
  transition: background-color 0.15s ease, color 0.15s ease;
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

.msg-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.88);
  transition: color 0.18s ease;
}

.msg-link:hover,
.msg-link.active {
  color: var(--brand);
}

.unread-pill {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background-color: var(--danger);
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.user-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.92);
}

.user-avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: linear-gradient(135deg, #00bebd, #009193);
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.logout-btn {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.65);
  padding: 4px 8px;
  border-radius: 6px;
  transition: color 0.16s ease, background-color 0.16s ease;
}

.logout-btn:hover {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.1);
}

.shell-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 20px 56px;
}

.shell-main.full-bleed {
  max-width: none;
  margin: 0;
  padding: 0 0 48px;
}

@media (max-width: 860px) {
  .boss-header {
    height: auto;
  }

  .header-inner {
    flex-wrap: wrap;
    padding: 0;
    gap: 0;
  }

  .header-left {
    display: contents;
  }

  .brand-link {
    order: 1;
    height: 48px;
    padding-left: 14px;
  }

  .header-right {
    order: 2;
    margin-left: auto;
    height: 48px;
    padding-right: 14px;
    gap: 10px;
  }

  .top-nav {
    order: 3;
    width: 100%;
    height: 42px;
    padding: 0 14px;
    gap: 18px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    -webkit-overflow-scrolling: touch;
    overscroll-behavior-x: contain;
  }

  .user-name,
  .role-badge {
    display: none;
  }

  .shell-main {
    padding: 16px 14px 40px;
  }

  .shell-main.full-bleed {
    padding: 0 0 36px;
  }
}
</style>
