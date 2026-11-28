<script setup>
import { computed } from 'vue'
import {
  appStore,
  formatDateTime,
  openApplyDialog,
  roomState,
} from '../stores/appStore'
import NavIcon from '../components/NavIcon.vue'

const win = computed(() => appStore.supplementWindow)

const windowBannerText = computed(() => {
  if (!win.value) return '补录窗口状态未知'
  if (win.value.open) {
    const target = new Date(String(win.value.closesAt).replace(' ', 'T'))
    const days = Math.max(0, Math.ceil((target.getTime() - Date.now()) / 86400000))
    const mmdd = String(win.value.closesAt || '').slice(5, 10)
    return `补录窗口已开启：剩余 ${days} 天（至 ${mmdd} 23:59），未匹配同学可在此补投仍有空缺的项目（按正常流程筛选录取），也可在「收到的邀约」查看首轮落选项目发来的主动邀约`
  }
  return win.value.closeReason
    ? `补录窗口未开启：${win.value.closeReason}`
    : '补录窗口未开启，窗口开放前投递按钮暂不可用'
})

const poolProjects = computed(() => {
  return appStore.projects.filter(
    (p) =>
      roomState(p) === '报名中' &&
      !p.applied &&
      Number(p.committed) < Number(p.quota),
  )
})

function handleApply(project) {
  if (!win.value?.open) return
  openApplyDialog(project, null, { isSupplement: true })
}
</script>

<template>
  <section class="supplement-page">
    <header class="page-header">
      <div>
        <h1>补录项目</h1>
        <p>首轮未匹配或落选同学可在此向仍有名额的开放项目发起补录投递，投递后将由导师按正常流程进行筛选与录取。</p>
      </div>
      <router-link to="/student/invitations" class="btn-secondary">
        <span>查看收到的邀约</span>
      </router-link>
    </header>

    <div class="window-banner" :class="win?.open ? 'open' : 'closed'" role="status">
      <NavIcon :name="win?.open ? 'clock' : 'shield'" :size="17" />
      <span>{{ windowBannerText }}</span>
    </div>

    <div v-if="poolProjects.length === 0" class="boss-card empty-card">
      <div class="empty-icon">
        <NavIcon name="layers" :size="26" />
      </div>
      <h2>暂无可补录的开放项目</h2>
      <p>当前未投递的开放项目均已满额，或你已投递所有符合条件的项目。</p>
    </div>

    <div v-else class="pool-grid">
      <article v-for="p in poolProjects" :key="p.id" class="boss-card pool-card">
        <div class="card-top">
          <div class="badge-group">
            <span class="status-chip teal">{{ p.type }}</span>
            <span class="team-text">{{ p.team_name }}</span>
          </div>
          <span class="remain-badge">剩余 {{ p.quota - p.committed }} 名额</span>
        </div>

        <h2 class="pool-title">
          <router-link :to="`/student/opportunity/${p.id}`">{{ p.title }}</router-link>
        </h2>

        <p class="pool-desc">{{ p.description }}</p>

        <div v-if="p.directions?.length" class="dir-row">
          <span v-for="dir in p.directions" :key="dir" class="dir-pill">{{ dir }}</span>
        </div>

        <div class="req-grid">
          <span>年级：<strong>{{ p.grade_req || '不限' }}</strong></span>
          <span>绩点：<strong>{{ p.gpa_req || '不限' }}</strong></span>
          <span>四六级：<strong>{{ p.cet_req || '不限' }}</strong></span>
          <span>截止：<strong>{{ formatDateTime(p.deadline) }}</strong></span>
        </div>

        <footer class="card-actions">
          <router-link :to="`/student/opportunity/${p.id}`" class="btn-ghost btn-sm">
            查看详情
          </router-link>
          <button
            type="button"
            class="btn-primary btn-sm"
            :disabled="!win?.open"
            @click="handleApply(p)"
          >
            {{ win?.open ? '投递补录' : '窗口未开启' }}
          </button>
        </footer>
      </article>
    </div>
  </section>
</template>

<style scoped>
.window-banner {
  margin-bottom: 18px;
  padding: 13px 16px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
}

.window-banner.open {
  background-color: #eefafa;
  border: 1px solid #cceeee;
  color: #0b6e6f;
}

.window-banner.closed {
  background-color: var(--warning-soft);
  border: 1px solid #fde68a;
  color: #92400e;
}

.pool-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.pool-card {
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.pool-card:hover {
  border-color: var(--brand-border);
  box-shadow: 0 6px 20px rgba(0, 190, 189, 0.1);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.badge-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.team-text {
  font-size: 12.5px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.remain-badge {
  font-size: 13px;
  font-weight: 600;
  color: var(--danger);
  white-space: nowrap;
  flex-shrink: 0;
}

.pool-title {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
}

.pool-title a:hover {
  color: var(--brand-dark);
}

.pool-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.dir-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.dir-pill {
  font-size: 12px;
  padding: 2px 9px;
  border-radius: 6px;
  background-color: #f5f6f7;
  color: var(--text-secondary);
}

.req-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background-color: #f8fafb;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.req-grid strong {
  color: var(--text-primary);
  font-weight: 500;
}

.card-actions {
  margin-top: auto;
  padding-top: 4px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.empty-card {
  padding: 56px 24px;
  text-align: center;
}

.empty-icon {
  width: 54px;
  height: 54px;
  margin: 0 auto 14px;
  border-radius: 50%;
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.empty-card h2 {
  margin: 0;
  font-size: 17px;
  color: var(--text-primary);
}

.empty-card p {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--text-muted);
}

@media (max-width: 860px) {
  .pool-grid {
    grid-template-columns: 1fr;
  }
}
</style>
