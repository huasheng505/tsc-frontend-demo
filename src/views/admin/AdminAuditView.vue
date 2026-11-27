<script setup>
import { computed, reactive, ref } from 'vue'
import {
  AUDIT_EVENT_LABELS,
  AUDIT_ROLE_LABELS,
  AUDIT_TARGET_LABELS,
  appStore,
  formatDateTime,
} from '../../stores/appStore'
import BossSelect from '../../components/BossSelect.vue'

const PAGE_STEP = 6

const qInput = ref('')
const roleFilter = ref('')
const targetFilter = ref('')
const visibleLimit = ref(PAGE_STEP)
const expandedMap = reactive({})

const roleOptions = [
  { value: '', label: '全部角色' },
  { value: 'admin', label: '管理员' },
  { value: 'recruiter', label: '招募者' },
  { value: 'student', label: '学生' },
  { value: 'system', label: '系统' },
]

const targetOptions = computed(() => [
  { value: '', label: '全部对象' },
  ...Object.entries(AUDIT_TARGET_LABELS).map(([value, label]) => ({ value, label })),
])

const filteredEvents = computed(() => {
  const kw = qInput.value.trim().toLowerCase()
  return appStore.auditEvents.filter((ev) => {
    if (roleFilter.value && ev.actor_role !== roleFilter.value) {
      return false
    }
    if (targetFilter.value && ev.target_type !== targetFilter.value) {
      return false
    }
    if (kw) {
      const hay = `${ev.actor_name || ''} ${ev.summary || ''} ${eventLabel(ev.event_type)} ${ev.ip || ''}`.toLowerCase()
      if (!hay.includes(kw)) return false
    }
    return true
  })
})

const pagedEvents = computed(() =>
  filteredEvents.value.slice(0, visibleLimit.value),
)

const hasMore = computed(
  () => pagedEvents.value.length < filteredEvents.value.length,
)

function eventLabel(type) {
  return AUDIT_EVENT_LABELS[type] || type || '-'
}

function roleLabel(role) {
  return AUDIT_ROLE_LABELS[role] || role || '-'
}

function targetLabel(ev) {
  if (!ev.target_type) return '-'
  const label = AUDIT_TARGET_LABELS[ev.target_type] || ev.target_type
  return ev.target_id ? `${label} #${ev.target_id}` : label
}

function prettyDetail(detail) {
  if (!detail) return '-'
  try {
    return JSON.stringify(JSON.parse(detail), null, 2)
  } catch {
    return detail
  }
}

function toggleExpand(id) {
  expandedMap[id] = !expandedMap[id]
}

function loadMore() {
  visibleLimit.value += PAGE_STEP
}

function resetFilters() {
  qInput.value = ''
  roleFilter.value = ''
  targetFilter.value = ''
  visibleLimit.value = PAGE_STEP
}
</script>

<template>
  <section class="admin-audit-page">
    <header class="page-header">
      <div>
        <h1>审计中心</h1>
        <p>统一记录登录、敏感画像查看、审批决策与核心业务变更，支持全链路追溯。</p>
      </div>
    </header>

    <!-- Filter Bar -->
    <div class="boss-card toolbar-card">
      <div class="search-wrap">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="6" stroke="#9ca3af" stroke-width="1.6" />
          <path d="M13.5 13.5L17 17" stroke="#9ca3af" stroke-width="1.6" stroke-linecap="round" />
        </svg>
        <input
          v-model="qInput"
          type="text"
          class="toolbar-input"
          placeholder="搜索动作摘要 / 操作者 / 事件类型"
        />
      </div>

      <BossSelect
        v-model="roleFilter"
        variant="pill"
        placeholder="全部角色"
        :options="roleOptions"
      />

      <BossSelect
        v-model="targetFilter"
        variant="pill"
        placeholder="全部对象"
        :options="targetOptions"
      />

      <button type="button" class="btn-ghost btn-sm" @click="resetFilters">
        重置
      </button>

      <span class="count-note">
        已显示 {{ pagedEvents.length }} / {{ filteredEvents.length }} 条
      </span>
    </div>

    <!-- Audit Table -->
    <div class="boss-card table-card">
      <div class="table-scroll">
        <table class="boss-table">
          <thead>
            <tr>
              <th>时间</th>
              <th>操作者</th>
              <th>事件类型</th>
              <th>对象</th>
              <th>动作摘要</th>
              <th>IP</th>
              <th>结果</th>
              <th>详情</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="pagedEvents.length === 0">
              <td colspan="8" class="empty-cell">暂无匹配的审计记录</td>
            </tr>
            <template v-for="ev in pagedEvents" :key="ev.id">
              <tr>
                <td class="time-cell">{{ formatDateTime(ev.created_at) }}</td>
                <td>
                  <strong>{{ ev.actor_name || '-' }}</strong>
                  <span class="role-sub">（{{ roleLabel(ev.actor_role) }}）</span>
                </td>
                <td>
                  <span class="status-chip teal">{{ eventLabel(ev.event_type) }}</span>
                </td>
                <td>{{ targetLabel(ev) }}</td>
                <td class="summary-cell">{{ ev.summary || '-' }}</td>
                <td><span class="mono-text">{{ ev.ip || '-' }}</span></td>
                <td>
                  <span class="status-chip success">
                    {{ ev.result }}{{ ev.status_code ? ` / ${ev.status_code}` : '' }}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    class="btn-ghost btn-sm"
                    @click="toggleExpand(ev.id)"
                  >
                    {{ expandedMap[ev.id] ? '收起' : '展开' }}
                  </button>
                </td>
              </tr>
              <tr v-if="expandedMap[ev.id]" class="detail-row">
                <td colspan="8">
                  <pre class="json-pre">{{ prettyDetail(ev.detail) }}</pre>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <footer v-if="filteredEvents.length > 0" class="table-footer">
        <button v-if="hasMore" type="button" class="btn-secondary btn-sm" @click="loadMore">
          加载更多审计记录
        </button>
        <span v-else class="no-more-text">已加载全部 {{ filteredEvents.length }} 条记录</span>
      </footer>
    </div>
  </section>
</template>

<style scoped>
.toolbar-card {
  padding: 14px 18px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.search-wrap {
  flex: 1;
  min-width: 220px;
  max-width: 340px;
  height: 34px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid #e3e7ed;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-wrap:focus-within {
  border-color: var(--brand);
  box-shadow: 0 0 0 2px rgba(0, 190, 189, 0.1);
}

.toolbar-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: var(--text-primary);
}

.count-note {
  margin-left: auto;
  font-size: 12.5px;
  color: var(--text-muted);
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
  font-size: 13px;
  text-align: left;
}

.boss-table th {
  padding: 12px 14px;
  background-color: #f8fafb;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 12px;
  border-bottom: 1px solid var(--border-light);
  white-space: nowrap;
}

.boss-table td {
  padding: 12px 14px;
  border-bottom: 1px solid var(--border-light);
  color: var(--text-primary);
  vertical-align: middle;
}

.boss-table tbody tr:hover {
  background-color: #fafdfd;
}

.time-cell {
  white-space: nowrap;
  color: var(--text-secondary) !important;
  font-size: 12.5px;
}

.role-sub {
  font-size: 12px;
  color: var(--text-muted);
}

.summary-cell {
  min-width: 220px;
  max-width: 320px;
  line-height: 1.45;
}

.mono-text {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: var(--text-secondary);
}

.detail-row td {
  background-color: #f8fafb;
  padding: 12px 18px;
}

.json-pre {
  margin: 0;
  padding: 10px 14px;
  border-radius: 8px;
  background-color: #202329;
  color: #a7f3d0;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-all;
}

.empty-cell {
  text-align: center;
  padding: 40px 16px !important;
  color: var(--text-muted) !important;
}

.table-footer {
  padding: 14px 18px;
  background-color: #fafbfc;
  display: flex;
  justify-content: center;
}

.no-more-text {
  font-size: 12.5px;
  color: var(--text-muted);
}
</style>
