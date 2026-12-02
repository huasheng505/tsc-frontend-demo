<script setup>
import { computed, reactive, ref } from 'vue'
import {
  appStore,
  confirmJoinProject,
  declineJoinProject,
  formatDateTime,
  getProjectPhaseInfo,
  isOfficialProject,
  respondSupplementInterview,
  updateApplicationOrder,
  withdrawApplication,
} from '../stores/appStore'
import BossConfirmDialog from '../components/BossConfirmDialog.vue'
import NavIcon from '../components/NavIcon.vue'

const filterMode = ref('all') // 'all' | 'action' | 'waitlist' | 'joined'
const orderDrafts = reactive({})
const confirmState = reactive({
  show: false,
  mode: '', // 'withdraw' | 'declineJoin' | 'declineInterview'
  title: '',
  message: '',
  confirmText: '确认',
  target: null,
})

const applications = computed(() => appStore.myApplications)

const ACTION_REQUIRED_STATUSES = ['selected', 'supp_interview_invited', 'supp_admit_invited']

const actionCount = computed(
  () => applications.value.filter((a) => ACTION_REQUIRED_STATUSES.includes(a.application_status)).length,
)

const waitlistCount = computed(
  () =>
    applications.value.filter((a) =>
      ['waitlist', 'supp_interviewing'].includes(a.application_status),
    ).length,
)

const joinedCount = computed(
  () => applications.value.filter((a) => a.application_status === 'joined').length,
)

const visibleApplications = computed(() => {
  if (filterMode.value === 'action') {
    return applications.value.filter((a) => ACTION_REQUIRED_STATUSES.includes(a.application_status))
  }
  if (filterMode.value === 'waitlist') {
    return applications.value.filter((a) =>
      ['waitlist', 'supp_interviewing'].includes(a.application_status),
    )
  }
  if (filterMode.value === 'joined') {
    return applications.value.filter((a) => a.application_status === 'joined')
  }
  return applications.value
})

function findProject(projectId) {
  return appStore.projects.find((p) => p.id === projectId) || null
}

function statusLabel(app) {
  const key = app.application_status
  return appStore.constants.APPLICATION_STATUS[key] || key
}

function statusTone(app) {
  const key = app.application_status
  if (key === 'joined') return 'success'
  if (ACTION_REQUIRED_STATUSES.includes(key)) return 'warning'
  if (key === 'interview' || key === 'supp_interviewing') return 'teal'
  if (key === 'waitlist') return 'warning'
  return 'neutral'
}

function isOrderable(app) {
  return ['pending', 'interview'].includes(app.application_status)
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

function askWithdraw(app) {
  confirmState.mode = 'withdraw'
  confirmState.title = '确认撤回投递'
  confirmState.message = `确认撤回对「${app.title}」的投递吗？撤回后投递记录将被移除，志愿顺序立即释放。`
  confirmState.confirmText = '确认撤回'
  confirmState.target = app
  confirmState.show = true
}

function askDeclineJoin(app) {
  confirmState.mode = 'declineJoin'
  confirmState.title = '确认拒绝入组'
  confirmState.message = `确认拒绝加入「${app.title}」吗？拒绝后志愿顺序将被释放，同时您的信息将退出该项目，之后不可再投递该项目。`
  confirmState.confirmText = '确认拒绝入组'
  confirmState.target = app
  confirmState.show = true
}

function askDeclineInterview(app) {
  confirmState.mode = 'declineInterview'
  confirmState.title = '确认拒绝补录面试'
  confirmState.message = `确认拒绝「${app.title}」的补录面试邀请吗？拒绝后您将离开该项目补录名单，志愿顺序释放，之后不可再投递该项目。`
  confirmState.confirmText = '确认拒绝面试'
  confirmState.target = app
  confirmState.show = true
}

function handleConfirmAction() {
  const target = confirmState.target
  if (target) {
    if (confirmState.mode === 'withdraw') {
      withdrawApplication(target.application_id)
    } else if (confirmState.mode === 'declineJoin') {
      declineJoinProject(target.application_id)
    } else if (confirmState.mode === 'declineInterview') {
      respondSupplementInterview(target.application_id, false)
    }
  }
  confirmState.show = false
  confirmState.target = null
}
</script>

<template>
  <section class="applications-page">
    <header class="page-header">
      <div>
        <h1>我的投递</h1>
        <p>实时跟踪投递进度（待审核 / 待面试 / 已落选待补录 / 通过选拔 / 已入组），支持撤回投递、志愿排序及补录邀约确认。</p>
      </div>
      <router-link to="/projects" class="btn-secondary">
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
          :class="{ active: filterMode === 'action' }"
          :aria-pressed="filterMode === 'action'"
          @click="filterMode = 'action'"
        >
          <span>待我确认/回应</span>
          <span class="seg-badge" :class="{ attention: actionCount > 0 }">
            {{ actionCount }}
          </span>
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: filterMode === 'waitlist' }"
          :aria-pressed="filterMode === 'waitlist'"
          @click="filterMode = 'waitlist'"
        >
          <span>已落选待补录</span>
          <span class="seg-badge">{{ waitlistCount }}</span>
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
          filterMode === 'action'
            ? '暂无待确认或待回应的项目'
            : filterMode === 'waitlist'
              ? '暂无处于待补录状态的项目'
              : filterMode === 'joined'
                ? '暂未确认加入任何项目'
                : '还没有投递记录'
        }}
      </h2>
      <p>前往“探索项目”浏览处于招募中或 5 日补录期的项目并投递志愿。</p>
      <router-link to="/projects" class="btn-primary empty-cta">
        去探索项目
      </router-link>
    </div>

    <!-- Application Cards -->
    <div v-else class="app-list">
      <article
        v-for="app in visibleApplications"
        :key="app.application_id"
        class="boss-card app-card"
        :class="{ highlight: ACTION_REQUIRED_STATUSES.includes(app.application_status) }"
      >
        <div class="app-main-row">
          <div class="app-info">
            <div class="app-badges">
              <span class="status-chip teal">{{ app.type }}</span>
              <span
                v-if="findProject(app.project_id)"
                class="status-chip"
                :class="isOfficialProject(findProject(app.project_id)) ? 'success' : 'neutral'"
              >
                {{ isOfficialProject(findProject(app.project_id)) ? '官方项目' : '非官方' }}
              </span>
              <span class="team-name">{{ app.team_name }}</span>
              <span v-if="app.preference_order" class="order-pill">第 {{ app.preference_order }} 志愿</span>
              <span v-if="app.is_supplement_apply" class="status-chip teal">补录期投递</span>
            </div>

            <h2 class="app-title">
              <router-link :to="`/opportunity/${app.project_id}`">
                {{ app.title }}
              </router-link>
            </h2>

            <div class="app-time">
              投递于 {{ formatDateTime(app.applied_at) }}
              <template v-if="findProject(app.project_id)">
                · 项目状态：{{ getProjectPhaseInfo(findProject(app.project_id)).label }}
              </template>
            </div>
          </div>

          <div class="app-right">
            <span class="status-chip" :class="statusTone(app)">
              {{ statusLabel(app) }}
            </span>

            <div class="app-actions">
              <!-- Passed Selection or Supplement Admit Invite: Confirm / Decline Join -->
              <template v-if="app.application_status === 'selected' || app.application_status === 'supp_admit_invited'">
                <button
                  type="button"
                  class="btn-primary btn-sm"
                  @click="confirmJoinProject(app.application_id)"
                >
                  确认入组
                </button>
                <button
                  type="button"
                  class="btn-ghost btn-sm"
                  @click="askDeclineJoin(app)"
                >
                  拒绝入组
                </button>
              </template>

              <!-- Supplement Interview Invite: Accept / Decline -->
              <template v-else-if="app.application_status === 'supp_interview_invited'">
                <button
                  type="button"
                  class="btn-primary btn-sm"
                  @click="respondSupplementInterview(app.application_id, true)"
                >
                  同意面试
                </button>
                <button
                  type="button"
                  class="btn-ghost btn-sm"
                  @click="askDeclineInterview(app)"
                >
                  拒绝面试
                </button>
              </template>

              <!-- Pending / Interview: Withdraw -->
              <template v-else-if="isOrderable(app)">
                <button
                  type="button"
                  class="btn-danger-outline btn-sm"
                  @click="askWithdraw(app)"
                >
                  撤回投递
                </button>
                <router-link
                  :to="`/opportunity/${app.project_id}`"
                  class="text-action-link"
                >
                  项目详情 →
                </router-link>
              </template>

              <router-link
                v-else
                :to="`/opportunity/${app.project_id}`"
                class="text-action-link"
              >
                项目详情 →
              </router-link>
            </div>
          </div>
        </div>

        <!-- Contextual Progress Hints -->
        <div v-if="app.application_status === 'waitlist'" class="extra-row info">
          <strong>已落选待补录：</strong>
          <span>您已进入该项目补录名单；项目到达招募截止时间自动进入 5 日补录期后，责任人可向您发送补录面试或直接入组邀约。</span>
        </div>

        <div v-else-if="app.application_status === 'supp_interviewing'" class="extra-row info">
          <strong>补录面试中：</strong>
          <span>您已同意补录面试，请留意导师联系信息，面试完成后责任人将决定是否向您发送入组邀请。</span>
        </div>

        <div v-else-if="app.application_status === 'selected' || app.application_status === 'supp_admit_invited'" class="extra-row warning">
          <strong>待您再次确认入组：</strong>
          <span>点击「确认入组」将立即占用名额并释放对应志愿顺序；若拒绝入组，您的信息将退出该项目且不可再投。</span>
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
      :title="confirmState.title"
      :message="confirmState.message"
      :confirm-text="confirmState.confirmText"
      danger
      @confirm="handleConfirmAction"
      @cancel="confirmState.show = false"
    />
  </section>
</template>

<style scoped>
.toolbar-row {
  margin-bottom: 16px;
}

.segmented-control {
  max-width: 100%;
  overflow-x: auto;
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
  flex-wrap: wrap;
  gap: 10px;
}

.btn-danger-outline {
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid #fecaca;
  background-color: #ffffff;
  color: var(--danger);
  font-size: 12.5px;
  font-weight: 500;
}

.btn-danger-outline:hover {
  background-color: var(--danger-soft);
  border-color: var(--danger);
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
  line-height: 1.55;
}

.extra-row.warning {
  background-color: var(--warning-soft);
  color: #92400e;
}

.extra-row.info {
  background-color: #eefafa;
  color: #0b6e6f;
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

.empty-cta {
  padding: 0 22px;
  height: 38px;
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

  .order-input {
    font-size: 16px;
  }
}
</style>
