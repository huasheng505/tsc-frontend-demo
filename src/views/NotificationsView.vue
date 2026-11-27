<script setup>
import { computed, ref } from 'vue'
import {
  currentNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  unreadCount,
} from '../stores/appStore'
import NavIcon from '../components/NavIcon.vue'

const filterMode = ref('all')

const visibleList = computed(() => {
  if (filterMode.value === 'unread') {
    return currentNotifications.value.filter((n) => !n.is_read)
  }
  return currentNotifications.value
})

const TYPE_META = {
  invite: { label: '邀约', tone: 'teal', icon: 'inbox' },
  admission: { label: '录取', tone: 'success', icon: 'check' },
  interview: { label: '面试', tone: 'warning', icon: 'clock' },
  rejected: { label: '落选', tone: 'danger', icon: 'close' },
  returned: { label: '投递退回', tone: 'warning', icon: 'file' },
  result: { label: '进度更新', tone: 'teal', icon: 'bell' },
  system: { label: '系统消息', tone: 'neutral', icon: 'shield' },
}

function getTypeMeta(type) {
  return TYPE_META[type] || { label: '通知', tone: 'neutral', icon: 'bell' }
}
</script>

<template>
  <section class="notifications-page">
    <header class="page-header">
      <div>
        <h1>消息通知</h1>
        <p>查看投递进展、录取和补录邀约。</p>
      </div>
      <button
        type="button"
        class="btn-secondary"
        :disabled="unreadCount === 0"
        @click="markAllNotificationsRead"
      >
        <NavIcon name="check" :size="16" />
        <span>全部已读</span>
      </button>
    </header>

    <div class="boss-card msg-card">
      <div class="msg-toolbar">
        <div class="segmented-control" role="group" aria-label="筛选消息">
          <button
            type="button"
            class="segmented-btn"
            :class="{ active: filterMode === 'all' }"
            :aria-pressed="filterMode === 'all'"
            @click="filterMode = 'all'"
          >
            <span>全部</span>
            <span class="seg-count">{{ currentNotifications.length }}</span>
          </button>
          <button
            type="button"
            class="segmented-btn"
            :class="{ active: filterMode === 'unread' }"
            :aria-pressed="filterMode === 'unread'"
            @click="filterMode = 'unread'"
          >
            <span>未读</span>
            <span class="seg-count">{{ unreadCount }}</span>
          </button>
        </div>
      </div>

      <div v-if="visibleList.length === 0" class="empty-box">
        <div class="empty-icon">
          <NavIcon name="bell" :size="26" />
        </div>
        <p>{{ filterMode === 'unread' ? '没有未读消息。' : '暂无消息通知。' }}</p>
      </div>

      <div v-else class="msg-list">
        <article
          v-for="item in visibleList"
          :key="item.id"
          class="msg-row"
          :class="{ unread: !item.is_read }"
        >
          <div class="msg-icon-wrap" :class="getTypeMeta(item.type).tone">
            <NavIcon :name="getTypeMeta(item.type).icon" :size="18" />
          </div>

          <div class="msg-content">
            <div class="msg-meta-line">
              <span class="status-chip" :class="getTypeMeta(item.type).tone">
                {{ getTypeMeta(item.type).label }}
              </span>
              <span v-if="!item.is_read" class="unread-dot-label">未读</span>
              <time class="msg-time">{{ item.created_at }}</time>
            </div>
            <p class="msg-text">{{ item.content }}</p>
          </div>

          <div class="msg-actions">
            <button
              v-if="!item.is_read"
              type="button"
              class="btn-secondary btn-sm"
              @click="markNotificationRead(item.id)"
            >
              标为已读
            </button>
            <span v-else class="read-label">已读</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.msg-card {
  overflow: hidden;
}

.msg-toolbar {
  padding: 16px 22px;
  border-bottom: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.seg-count {
  font-size: 12px;
  color: var(--text-muted);
}

.segmented-btn.active .seg-count {
  color: var(--brand-dark);
}

.msg-list {
  display: flex;
  flex-direction: column;
}

.msg-row {
  padding: 18px 22px;
  border-bottom: 1px solid var(--border-light);
  display: flex;
  align-items: flex-start;
  gap: 14px;
  transition: background-color 0.16s ease;
}

.msg-row:last-child {
  border-bottom: none;
}

.msg-row.unread {
  background-color: #f4fbfb;
}

.msg-row:hover {
  background-color: #f9fcfc;
}

.msg-icon-wrap {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.msg-icon-wrap.teal {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.msg-icon-wrap.success {
  background-color: var(--success-soft);
  color: #059669;
}

.msg-icon-wrap.warning {
  background-color: var(--warning-soft);
  color: #d97706;
}

.msg-icon-wrap.danger {
  background-color: var(--danger-soft);
  color: var(--danger);
}

.msg-icon-wrap.neutral {
  background-color: #f3f4f6;
  color: #4b5563;
}

.msg-content {
  flex: 1;
  min-width: 0;
}

.msg-meta-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}

.unread-dot-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--brand-dark);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.unread-dot-label::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--brand);
}

.msg-time {
  font-size: 12px;
  color: var(--text-muted);
}

.msg-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-primary);
}

.msg-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.read-label {
  font-size: 12px;
  color: var(--text-muted);
  padding: 6px 10px;
}

.empty-box {
  padding: 56px 20px;
  text-align: center;
  color: var(--text-muted);
}

.empty-icon {
  width: 52px;
  height: 52px;
  margin: 0 auto 12px;
  border-radius: 50%;
  background-color: #f4f6f8;
  color: #9ca3af;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.empty-box p {
  margin: 0;
  font-size: 14px;
}

@media (max-width: 640px) {
  .msg-row {
    flex-direction: column;
  }

  .msg-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
