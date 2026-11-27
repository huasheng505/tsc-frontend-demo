<script setup>
import { computed, ref } from 'vue'
import {
  appStore,
  formatDateTime,
  retryNotificationDelivery,
} from '../../stores/appStore'

const statusFilter = ref('failed') // 'failed' | 'success' | 'skipped' | 'all'

const counts = computed(() => ({
  failed: appStore.notificationDeliveries.filter((d) => d.status === 'failed').length,
  success: appStore.notificationDeliveries.filter((d) => d.status === 'success').length,
  skipped: appStore.notificationDeliveries.filter((d) => d.status === 'skipped').length,
  all: appStore.notificationDeliveries.length,
}))

const visibleDeliveries = computed(() => {
  if (statusFilter.value === 'all') {
    return appStore.notificationDeliveries
  }
  return appStore.notificationDeliveries.filter((d) => d.status === statusFilter.value)
})

function statusLabel(s) {
  return ({ failed: '失败', success: '成功', skipped: '已跳过' })[s] || s
}

function statusTone(s) {
  if (s === 'failed') return 'danger'
  if (s === 'success') return 'success'
  return 'neutral'
}
</script>

<template>
  <section class="admin-deliveries-page">
    <header class="page-header">
      <div>
        <h1>通知送达</h1>
        <p>监控企业微信与邮箱兜底通道的发送状态，支持对投递失败的消息执行单条重试。</p>
      </div>
    </header>

    <div class="toolbar-row">
      <div class="segmented-control" role="group" aria-label="送达状态筛选">
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: statusFilter === 'failed' }"
          @click="statusFilter = 'failed'"
        >
          <span>失败</span>
          <span class="seg-count" :class="{ dangerDot: counts.failed > 0 }">
            {{ counts.failed }}
          </span>
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: statusFilter === 'success' }"
          @click="statusFilter = 'success'"
        >
          <span>成功</span>
          <span class="seg-count">{{ counts.success }}</span>
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: statusFilter === 'skipped' }"
          @click="statusFilter = 'skipped'"
        >
          <span>已跳过</span>
          <span class="seg-count">{{ counts.skipped }}</span>
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: statusFilter === 'all' }"
          @click="statusFilter = 'all'"
        >
          <span>全部</span>
          <span class="seg-count">{{ counts.all }}</span>
        </button>
      </div>
    </div>

    <div class="boss-card table-card">
      <div class="table-scroll">
        <table class="boss-table">
          <thead>
            <tr>
              <th>接收用户</th>
              <th>渠道</th>
              <th>状态</th>
              <th>尝试次数</th>
              <th>错误信息</th>
              <th>创建时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="visibleDeliveries.length === 0">
              <td colspan="7" class="empty-cell">当前筛选条件下暂无送达记录</td>
            </tr>
            <tr v-for="d in visibleDeliveries" :key="d.id">
              <td>
                <strong>{{ d.name }}</strong>
                <span class="user-num">（{{ d.number }}）</span>
              </td>
              <td>
                <span class="channel-pill">
                  {{ d.channel === 'wecom' ? '企业微信' : '邮箱' }}
                </span>
              </td>
              <td>
                <span class="status-chip" :class="statusTone(d.status)">
                  {{ statusLabel(d.status) }}
                </span>
              </td>
              <td>{{ d.attempts }} 次</td>
              <td class="error-cell">{{ d.error || '-' }}</td>
              <td class="time-cell">{{ formatDateTime(d.created_at) }}</td>
              <td>
                <button
                  v-if="d.status === 'failed'"
                  type="button"
                  class="btn-primary btn-sm"
                  @click="retryNotificationDelivery(d.id)"
                >
                  重试
                </button>
                <span v-else class="done-muted">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<style scoped>
.toolbar-row {
  margin-bottom: 16px;
}

.seg-count {
  font-size: 11.5px;
  color: var(--text-muted);
}

.seg-count.dangerDot {
  padding: 0 6px;
  border-radius: 999px;
  background-color: var(--danger);
  color: #ffffff;
  font-weight: 600;
}

.table-card {
  overflow: hidden;
}

.table-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;
}

.boss-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
  text-align: left;
}

.boss-table th {
  padding: 13px 16px;
  background-color: #f8fafb;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 12.5px;
  border-bottom: 1px solid var(--border-light);
  white-space: nowrap;
}

.boss-table td {
  padding: 13px 16px;
  border-bottom: 1px solid var(--border-light);
  color: var(--text-primary);
  vertical-align: middle;
}

.boss-table tbody tr:hover {
  background-color: #fafdfd;
}

.user-num {
  font-size: 12px;
  color: var(--text-muted);
}

.channel-pill {
  font-size: 12px;
  padding: 2px 9px;
  border-radius: 6px;
  background-color: #f3f4f6;
  color: #374151;
}

.error-cell {
  max-width: 280px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.time-cell {
  white-space: nowrap;
  font-size: 12.5px;
  color: var(--text-secondary) !important;
}

.done-muted {
  color: var(--text-muted);
}

.empty-cell {
  text-align: center;
  padding: 44px 16px !important;
  color: var(--text-muted) !important;
}
</style>
