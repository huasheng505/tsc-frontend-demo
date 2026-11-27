<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { appStore, getRoleHome, openApplyDialog } from '../stores/appStore'
import NavIcon from '../components/NavIcon.vue'

const route = useRoute()
const router = useRouter()

const title = computed(() => route.meta?.title || '功能模块')
const stepLabel = computed(() => route.meta?.step || '后续步骤规划')
const summary = computed(
  () => route.meta?.summary || '该页面已在路由与导航骨架中就绪，将在对应重构步骤中完成完整页面实现。',
)
const canDemoApply = computed(() => Boolean(route.meta?.canDemoApply))
const userRole = computed(() => appStore.user?.role || 'student')

function testApplyDialog() {
  openApplyDialog({
    id: 1,
    title: '智能代码审查与静态分析研究（演示项目）',
  })
}
</script>

<template>
  <section class="placeholder-page">
    <header class="page-header">
      <div>
        <h1>{{ title }}</h1>
        <p>路由路径：<code>{{ route.path }}</code></p>
      </div>
      <span class="status-chip teal">{{ stepLabel }}</span>
    </header>

    <div class="boss-card placeholder-card">
      <div class="placeholder-icon">
        <NavIcon name="layers" :size="26" />
      </div>
      <h2>{{ title }}模块已纳入导航骨架</h2>
      <p class="placeholder-summary">{{ summary }}</p>

      <div class="placeholder-actions">
        <router-link to="/notifications" class="btn-secondary">
          <NavIcon name="bell" :size="16" />
          <span>查看消息通知</span>
        </router-link>

        <button
          v-if="canDemoApply"
          type="button"
          class="btn-primary"
          @click="testApplyDialog"
        >
          <NavIcon name="plus" :size="16" />
          <span>体验投递弹窗</span>
        </button>

        <button
          v-else-if="route.path !== getRoleHome(userRole)"
          type="button"
          class="btn-primary"
          @click="router.push(getRoleHome(userRole))"
        >
          <span>返回角色首页</span>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.placeholder-card {
  padding: 44px 28px;
  text-align: center;
  max-width: 720px;
}

.placeholder-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 16px;
  border-radius: 16px;
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.placeholder-card h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.placeholder-summary {
  margin: 10px auto 24px;
  max-width: 520px;
  font-size: 14px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.placeholder-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
