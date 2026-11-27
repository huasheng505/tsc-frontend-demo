<script setup>
import { computed, reactive, ref } from 'vue'
import {
  acceptInvitation,
  appStore,
  declineInvitation,
  formatDateTime,
} from '../stores/appStore'
import BossConfirmDialog from '../components/BossConfirmDialog.vue'
import NavIcon from '../components/NavIcon.vue'

const filterMode = ref('all') // 'all' | 'pending'
const confirmState = reactive({
  show: false,
  target: null,
})

const invitations = computed(() => appStore.myInvitations)
const pendingCount = computed(
  () => invitations.value.filter((i) => i.status === 'pending').length,
)

const visibleInvitations = computed(() => {
  if (filterMode.value === 'pending') {
    return invitations.value.filter((i) => i.status === 'pending')
  }
  return invitations.value
})

function statusLabel(status) {
  return appStore.constants.INVITATION_STATUS[status] || status
}

function statusTone(status) {
  if (status === 'pending') return 'teal'
  if (status === 'accepted') return 'success'
  if (status === 'declined') return 'danger'
  return 'neutral'
}

function askDecline(inv) {
  confirmState.target = inv
  confirmState.show = true
}

function confirmDecline() {
  if (confirmState.target) {
    declineInvitation(confirmState.target.id)
  }
  confirmState.show = false
  confirmState.target = null
}
</script>

<template>
  <section class="invitations-page">
    <header class="page-header">
      <div>
        <h1>收到的邀约</h1>
        <p>招募者在补录期间主动向你发出的入组邀约，接受后将自动完成入组。</p>
      </div>
    </header>

    <div class="info-banner">
      <NavIcon name="inbox" :size="17" />
      <span>反向邀约说明：请在回应截止时间前确认是否接受；接受邀约将自动占用该项目剩余名额。</span>
    </div>

    <div class="toolbar-row">
      <div class="segmented-control" role="group" aria-label="邀约状态筛选">
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: filterMode === 'all' }"
          :aria-pressed="filterMode === 'all'"
          @click="filterMode = 'all'"
        >
          <span>全部邀约</span>
          <span class="seg-count">{{ invitations.length }}</span>
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: filterMode === 'pending' }"
          :aria-pressed="filterMode === 'pending'"
          @click="filterMode = 'pending'"
        >
          <span>待回应</span>
          <span class="seg-count" :class="{ activeDot: pendingCount > 0 }">
            {{ pendingCount }}
          </span>
        </button>
      </div>
    </div>

    <div v-if="visibleInvitations.length === 0" class="boss-card empty-card">
      <div class="empty-icon">
        <NavIcon name="inbox" :size="26" />
      </div>
      <h2>{{ filterMode === 'pending' ? '没有待回应的邀约' : '暂时没有收到邀约' }}</h2>
      <p>你也可以主动前往“探索项目”或“补录项目”投递心仪的课题组。</p>
    </div>

    <div v-else class="invite-list">
      <article
        v-for="inv in visibleInvitations"
        :key="inv.id"
        class="boss-card invite-card"
        :class="{ pending: inv.status === 'pending' }"
      >
        <div class="invite-main">
          <div class="invite-head">
            <div class="invite-badges">
              <span class="status-chip teal">{{ inv.type }}</span>
              <span class="status-chip" :class="statusTone(inv.status)">
                {{ statusLabel(inv.status) }}
              </span>
            </div>

            <h2 class="invite-title">
              <router-link :to="`/student/opportunity/${inv.project_id}`">
                {{ inv.title }}
              </router-link>
            </h2>

            <div class="invite-meta">
              <span>团队：<strong>{{ inv.team_name }}</strong></span>
              <span>招募者：<strong>{{ inv.recruiter_name }}</strong></span>
              <span>发出时间：{{ formatDateTime(inv.created_at) }}</span>
              <span v-if="inv.expires_at" class="deadline-text">
                回应截止：{{ formatDateTime(inv.expires_at) }}
              </span>
            </div>
          </div>

          <div class="invite-actions">
            <template v-if="inv.status === 'pending'">
              <button
                type="button"
                class="btn-primary btn-sm"
                @click="acceptInvitation(inv.id)"
              >
                接受并入组
              </button>
              <button
                type="button"
                class="btn-ghost btn-sm"
                @click="askDecline(inv)"
              >
                拒绝
              </button>
            </template>

            <router-link
              v-else
              :to="`/student/opportunity/${inv.project_id}`"
              class="detail-link"
            >
              查看项目 →
            </router-link>
          </div>
        </div>
      </article>
    </div>

    <BossConfirmDialog
      :show="confirmState.show"
      title="确认拒绝邀约"
      :message="`确认拒绝「${confirmState.target?.title || ''}」发来的补录邀约吗？拒绝后将无法再恢复该次邀约。`"
      confirm-text="确认拒绝"
      danger
      @confirm="confirmDecline"
      @cancel="confirmState.show = false"
    />
  </section>
</template>

<style scoped>
.info-banner {
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 10px;
  background-color: #eefafa;
  border: 1px solid #cceeee;
  color: #0b6e6f;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.toolbar-row {
  margin-bottom: 16px;
}

.seg-count {
  font-size: 11.5px;
  color: var(--text-muted);
}

.seg-count.activeDot {
  padding: 0 6px;
  border-radius: 999px;
  background-color: var(--brand);
  color: #ffffff;
  font-weight: 600;
}

.invite-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.invite-card {
  padding: 20px 24px;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.invite-card.pending {
  border-color: var(--brand-border);
  box-shadow: 0 4px 18px rgba(0, 190, 189, 0.1);
}

.invite-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.invite-head {
  min-width: 0;
  flex: 1;
}

.invite-badges {
  display: flex;
  align-items: center;
  gap: 8px;
}

.invite-title {
  margin: 10px 0 8px;
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
}

.invite-title a:hover {
  color: var(--brand-dark);
}

.invite-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 13px;
  color: var(--text-secondary);
}

.invite-meta strong {
  color: var(--text-primary);
  font-weight: 500;
}

.deadline-text {
  color: #d97706;
}

.invite-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.detail-link {
  font-size: 13px;
  font-weight: 500;
  color: var(--brand-dark);
  padding: 6px 10px;
  border-radius: 6px;
}

.detail-link:hover {
  background-color: var(--brand-soft);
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

@media (max-width: 720px) {
  .invite-main {
    flex-direction: column;
    align-items: flex-start;
  }

  .invite-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
