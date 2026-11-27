<script setup>
import { computed, reactive, ref } from 'vue'
import {
  appStore,
  confirmAdmission,
  declineAdmission,
  formatDateTime,
  openApplyDialog,
  updateApplicationOrder,
} from '../stores/appStore'
import BossConfirmDialog from '../components/BossConfirmDialog.vue'
import NavIcon from '../components/NavIcon.vue'

const filterMode = ref('all') // 'all' | 'offers' | 'joined'
const orderDrafts = reactive({})
const confirmState = reactive({
  show: false,
  target: null,
})

const applications = computed(() => appStore.myApplications)

const offersCount = computed(
  () => applications.value.filter((a) => a.admission_status === 'pending_confirm').length,
)

const joinedCount = computed(
  () => applications.value.filter((a) => a.admission_status === 'joined').length,
)

const visibleApplications = computed(() => {
  if (filterMode.value === 'offers') {
    return applications.value.filter((a) => a.admission_status === 'pending_confirm')
  }
  if (filterMode.value === 'joined') {
    return applications.value.filter((a) => a.admission_status === 'joined')
  }
  return applications.value
})

function statusKey(app) {
  return app.admission_status || app.application_status
}

function statusLabel(app) {
  const key = statusKey(app)
  return (
    appStore.constants.ADMISSION_STATUS[key] ||
    appStore.constants.APPLICATION_STATUS[key] ||
    key
  )
}

function statusTone(app) {
  const key = statusKey(app)
  if (key === 'pending_confirm') return 'warning'
  if (key === 'joined') return 'success'
  if (key === 'interview') return 'teal'
  if (key === 'returned') return 'warning'
  if (key === 'rejected' || key === 'declined') return 'danger'
  return 'neutral'
}

function isOrderable(app) {
  if (app.admission_status === 'joined' || app.admission_status === 'declined') {
    return false
  }
  return ['pending', 'interview', 'admitted'].includes(app.application_status)
}

function getOrderDraft(app) {
  if (orderDrafts[app.application_id] === undefined) {
    orderDrafts[app.application_id] = app.preference_order
  }
  return orderDrafts[app.application_id]
}

function setOrderDraft(app, val) {
  orderDrafts[app.application_id] = val
}

function saveOrder(app) {
  const val = getOrderDraft(app)
  updateApplicationOrder(app.application_id, val)
}

function handleConfirmOffer(app) {
  confirmAdmission(app.admission_id)
}

function askDeclineOffer(app) {
  confirmState.target = app
  confirmState.show = true
}

function handleDeclineConfirmed() {
  if (confirmState.target) {
    declineAdmission(confirmState.target.admission_id)
  }
  confirmState.show = false
  confirmState.target = null
}

function handleReapply(app) {
  const project = appStore.projects.find((p) => p.id === app.project_id) || {
    id: app.project_id,
    title: app.title,
    type: app.type,
    team_name: app.team_name,
  }
  openApplyDialog(project, (newOrder) => {
    orderDrafts[app.application_id] = newOrder
  })
}
</script>

<template>
  <section class="applications-page">
    <header class="page-header">
      <div>
        <h1>我的投递</h1>
        <p>管理志愿顺序，及时确认拟录取名额或跟进补录机会。</p>
      </div>
      <router-link to="/student/projects" class="btn-secondary">
        <span>探索项目 →</span>
      </router-link>
    </header>

    <!-- Segmented Filter Bar -->
    <div class="toolbar-row">
      <div class="segmented-control" role="group" aria-label="投递状态筛选">
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: filterMode === 'all' }"
          :aria-pressed="filterMode === 'all'"
          @click="filterMode = 'all'"
        >
          <span>全部投递</span>
          <span class="seg-badge">{{ applications.length }}</span>
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: filterMode === 'offers' }"
          :aria-pressed="filterMode === 'offers'"
          @click="filterMode = 'offers'"
        >
          <span>待确认录取</span>
          <span class="seg-badge" :class="{ attention: offersCount > 0 }">
            {{ offersCount }}
          </span>
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: filterMode === 'joined' }"
          :aria-pressed="filterMode === 'joined'"
          @click="filterMode = 'joined'"
        >
          <span>已入组</span>
          <span class="seg-badge">{{ joinedCount }}</span>
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="visibleApplications.length === 0" class="boss-card empty-card">
      <div class="empty-icon">
        <NavIcon name="file" :size="26" />
      </div>
      <h2>
        {{
          filterMode === 'offers'
            ? '暂无待确认的录取'
            : filterMode === 'joined'
              ? '暂未确认加入任何项目'
              : '还没有投递记录'
        }}
      </h2>
      <p>前往“探索项目”挑选感兴趣的科研、竞赛或工程实践项目进行投递。</p>
      <router-link to="/student/projects" class="btn-primary">
        去探索项目
      </router-link>
    </div>

    <!-- Application Cards -->
    <div v-else class="app-list">
      <article
        v-for="app in visibleApplications"
        :key="app.application_id"
        class="boss-card app-card"
        :class="{ highlight: app.admission_status === 'pending_confirm' }"
      >
        <div class="app-main-row">
          <div class="app-info">
            <div class="app-badges">
              <span class="status-chip teal">{{ app.type }}</span>
              <span class="team-name">{{ app.team_name }}</span>
              <span class="order-pill">第 {{ app.preference_order }} 志愿</span>
            </div>

            <h2 class="app-title">
              <router-link :to="`/student/opportunity/${app.project_id}`">
                {{ app.title }}
              </router-link>
            </h2>

            <div class="app-time">投递于 {{ formatDateTime(app.applied_at) }}</div>
          </div>

          <div class="app-right">
            <span class="status-chip" :class="statusTone(app)">
              {{ statusLabel(app) }}
            </span>

            <div class="app-actions">
              <template v-if="app.admission_status === 'pending_confirm'">
                <button
                  type="button"
                  class="btn-primary btn-sm"
                  @click="handleConfirmOffer(app)"
                >
                  确认入组
                </button>
                <button
                  type="button"
                  class="btn-ghost btn-sm"
                  @click="askDeclineOffer(app)"
                >
                  放弃名额
                </button>
              </template>

              <button
                v-else-if="app.application_status === 'returned'"
                type="button"
                class="btn-secondary btn-sm"
                @click="handleReapply(app)"
              >
                重新投递
              </button>

              <router-link
                v-else-if="app.application_status === 'rejected'"
                to="/student/supplement"
                class="text-action-link"
              >
                查看补录项目 →
              </router-link>

              <router-link
                v-else
                :to="`/student/opportunity/${app.project_id}`"
                class="text-action-link"
              >
                项目详情 →
              </router-link>
            </div>
          </div>
        </div>

        <!-- Returned Reason Banner -->
        <div v-if="app.application_status === 'returned'" class="extra-row warning">
          <strong>退回说明：</strong>
          <span>{{ app.return_reason || '项目要求已发生变更，请确认后重新投递。' }}</span>
        </div>

        <!-- Inline Preference Order Adjuster -->
        <form
          v-if="isOrderable(app)"
          class="extra-row order-bar"
          @submit.prevent="saveOrder(app)"
        >
          <label :for="`order-input-${app.application_id}`" class="order-label">
            调整志愿顺序（1–99）：
          </label>
          <input
            :id="`order-input-${app.application_id}`"
            type="number"
            min="1"
            max="99"
            required
            class="order-input"
            :value="getOrderDraft(app)"
            @input="setOrderDraft(app, $event.target.value)"
          />
          <button type="submit" class="btn-secondary btn-sm">保存顺序</button>
        </form>
      </article>
    </div>

    <BossConfirmDialog
      :show="confirmState.show"
      title="确认放弃录取名额"
      :message="`确认放弃「${confirmState.target?.title || ''}」的录取吗？放弃后该名额将立即释放给其他同学。`"
      confirm-text="确认放弃"
      danger
      @confirm="handleDeclineConfirmed"
      @cancel="confirmState.show = false"
    />
  </section>
</template>

<style scoped>
.toolbar-row {
  margin-bottom: 16px;
}

.seg-badge {
  font-size: 11.5px;
  color: var(--text-muted);
}

.seg-badge.attention {
  padding: 0 6px;
  border-radius: 999px;
  background-color: var(--danger);
  color: #ffffff;
  font-weight: 600;
}

.app-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.app-card {
  overflow: hidden;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.app-card.highlight {
  border-color: var(--brand);
  box-shadow: 0 6px 22px rgba(0, 190, 189, 0.12);
}

.app-main-row {
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.app-info {
  min-width: 0;
  flex: 1;
}

.app-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.team-name {
  font-size: 13px;
  color: var(--text-secondary);
}

.order-pill {
  font-size: 12px;
  color: #4b5563;
  background-color: #f3f4f6;
  padding: 2px 8px;
  border-radius: 6px;
}

.app-title {
  margin: 10px 0 6px;
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
}

.app-title a:hover {
  color: var(--brand-dark);
}

.app-time {
  font-size: 12.5px;
  color: var(--text-muted);
}

.app-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
  flex-shrink: 0;
}

.app-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.text-action-link {
  font-size: 13px;
  font-weight: 500;
  color: var(--brand-dark);
  padding: 5px 8px;
  border-radius: 6px;
  transition: background-color 0.15s ease;
}

.text-action-link:hover {
  background-color: var(--brand-soft);
}

.extra-row {
  padding: 12px 24px;
  border-top: 1px solid var(--border-light);
  font-size: 13px;
}

.extra-row.warning {
  background-color: var(--warning-soft);
  color: #92400e;
}

.order-bar {
  background-color: #f8fafb;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.order-label {
  color: var(--text-secondary);
}

.order-input {
  width: 78px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  background-color: #ffffff;
  font-size: 13px;
  color: var(--text-primary);
  outline: none;
}

.order-input:focus {
  border-color: var(--brand);
  box-shadow: 0 0 0 2px rgba(0, 190, 189, 0.12);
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
  margin: 8px 0 20px;
  font-size: 13px;
  color: var(--text-muted);
}

@media (max-width: 720px) {
  .app-main-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .app-right {
    width: 100%;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
