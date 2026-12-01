<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import {
  appStore,
  approveChangeRequest,
  formatDateDeadline,
  formatDateTime,
  rejectChangeRequest,
} from '../../stores/appStore'
import NavIcon from '../../components/NavIcon.vue'

const filterStatus = ref('pending') // 'pending' | 'approved' | 'rejected'

const rejectDialog = reactive({
  show: false,
  target: null,
  comment: '',
  error: '',
})

const counts = computed(() => ({
  pending: appStore.changeRequests.filter((c) => c.status === 'pending').length,
  approved: appStore.changeRequests.filter((c) => c.status === 'approved').length,
  rejected: appStore.changeRequests.filter((c) => c.status === 'rejected').length,
}))

const visibleRequests = computed(() =>
  appStore.changeRequests.filter((c) => c.status === filterStatus.value),
)

const FIELD_LABELS = {
  title: '项目名称',
  type: '项目类型',
  grade_req: '年级要求',
  quota: '招募名额',
  gpa_req: '绩点要求',
  cet_req: '四六级要求',
  deadline: '截止时间',
  description: '项目介绍',
  has_interview: '面试环节',
  contact_email: '联系方式（邮箱）',
  provides_workstation: '是否提供工位',
  project_contact: '项目联系方式',
}

function diffLines(cr) {
  if (cr.type === 'extension') {
    const before = cr.current?.deadline ? formatDateDeadline(cr.current.deadline) : '-'
    const after = cr.payload?.deadline ? formatDateDeadline(cr.payload.deadline) : '-'
    return [{ field: '截止时间', before, after }]
  }

  const cur = cr.current || {}
  const next = cr.payload || {}
  const out = []

  Object.keys(FIELD_LABELS).forEach((key) => {
    if (next[key] === undefined) return
    let before = cur[key]
    let after = next[key]
    if (key === 'has_interview') {
      before = before ? '需要面试' : '无需面试'
      after = after ? '需要面试' : '无需面试'
    } else if (key === 'provides_workstation') {
      before = before ? '提供工位' : '不提供工位'
      after = after ? '提供工位' : '不提供工位'
    } else if (key === 'deadline') {
      before = before ? formatDateDeadline(before) : '-'
      after = after ? formatDateDeadline(after) : '-'
    }
    if (String(before ?? '') !== String(after ?? '')) {
      out.push({
        field: FIELD_LABELS[key],
        before: before ?? '-',
        after: after ?? '-',
      })
    }
  })

  if (next.directions) {
    out.push({
      field: '方向标签',
      before: Array.isArray(cur.directions) ? cur.directions.join('、') : '-',
      after: Array.isArray(next.directions) ? next.directions.join('、') : '-',
    })
  }

  return out
}

function statusLabel(s) {
  return ({ pending: '待审批', approved: '已通过', rejected: '已驳回' })[s] || s
}

function statusTone(s) {
  if (s === 'pending') return 'warning'
  if (s === 'approved') return 'success'
  return 'danger'
}

function openRejectModal(cr) {
  rejectDialog.target = cr
  rejectDialog.comment = ''
  rejectDialog.error = ''
  rejectDialog.show = true
}

function submitReject() {
  if (!rejectDialog.comment.trim()) {
    rejectDialog.error = '请填写驳回意见。'
    return
  }
  if (rejectChangeRequest(rejectDialog.target.id, rejectDialog.comment)) {
    rejectDialog.show = false
    rejectDialog.target = null
  }
}

function handleEsc(e) {
  if (e.key === 'Escape' && rejectDialog.show) {
    rejectDialog.show = false
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleEsc)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleEsc)
})
</script>

<template>
  <section class="change-requests-page">
    <header class="page-header">
      <div>
        <h1>变更与延期审批</h1>
        <p>审核发布超 30 分钟的项目修改申请及报名截止延期申请，审批通过后将自动同步生效。</p>
      </div>
    </header>

    <div class="toolbar-row">
      <div class="segmented-control" role="group" aria-label="审批状态筛选">
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: filterStatus === 'pending' }"
          @click="filterStatus = 'pending'"
        >
          <span>待审批</span>
          <span class="seg-count" :class="{ attention: counts.pending > 0 }">
            {{ counts.pending }}
          </span>
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: filterStatus === 'approved' }"
          @click="filterStatus = 'approved'"
        >
          <span>已通过</span>
          <span class="seg-count">{{ counts.approved }}</span>
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: filterStatus === 'rejected' }"
          @click="filterStatus = 'rejected'"
        >
          <span>已驳回</span>
          <span class="seg-count">{{ counts.rejected }}</span>
        </button>
      </div>
    </div>

    <div v-if="visibleRequests.length === 0" class="boss-card empty-card">
      <div class="empty-icon">
        <NavIcon name="file" :size="26" />
      </div>
      <h2>暂无{{ statusLabel(filterStatus) }}的申请</h2>
      <p>当招募者提交项目要求变更或延期申请时，将在此展示并等待处理。</p>
    </div>

    <div v-else class="request-list">
      <article v-for="cr in visibleRequests" :key="cr.id" class="boss-card request-card">
        <header class="req-head">
          <div class="req-title-line">
            <h2>{{ cr.project_title }}</h2>
            <span class="status-chip teal">
              {{ cr.type === 'extension' ? '延期申请' : '要求变更' }}
            </span>
            <span class="status-chip" :class="statusTone(cr.status)">
              {{ statusLabel(cr.status) }}
            </span>
          </div>

          <div class="req-meta">
            <span>申请人：<strong>{{ cr.requester_name }}（{{ cr.requester_number }}）</strong></span>
            <span>提交时间：{{ formatDateTime(cr.created_at) }}</span>
            <span>申请原因：<strong>{{ cr.reason || '-' }}</strong></span>
          </div>
        </header>

        <!-- Field Diff Panel -->
        <div class="diff-box">
          <div class="diff-heading">修改前后对比</div>
          <div v-if="diffLines(cr).length === 0" class="diff-empty">无字段变化</div>
          <div v-else class="diff-rows">
            <div v-for="item in diffLines(cr)" :key="item.field" class="diff-row">
              <span class="diff-field">{{ item.field }}</span>
              <span class="diff-before">{{ item.before }}</span>
              <span class="diff-arrow">→</span>
              <span class="diff-after">{{ item.after }}</span>
            </div>
          </div>
        </div>

        <footer v-if="cr.status === 'pending'" class="req-actions">
          <button
            type="button"
            class="btn-primary btn-sm"
            @click="approveChangeRequest(cr.id)"
          >
            通过审批
          </button>
          <button
            type="button"
            class="btn-danger-outline btn-sm"
            @click="openRejectModal(cr)"
          >
            驳回申请
          </button>
        </footer>

        <footer v-else class="req-reviewed">
          <span>审批时间：{{ formatDateTime(cr.reviewed_at) }}</span>
          <span>审批意见：<strong>{{ cr.review_comment || '-' }}</strong></span>
        </footer>
      </article>
    </div>

    <!-- Reject Reason Modal -->
    <Transition name="dialog-fade">
      <div v-if="rejectDialog.show" class="modal-backdrop" @click.self="rejectDialog.show = false">
        <form class="modal-panel" @submit.prevent="submitReject">
          <header class="modal-head">
            <div>
              <h2>驳回变更申请</h2>
              <p>{{ rejectDialog.target?.project_title }}</p>
            </div>
            <button type="button" class="close-btn" @click="rejectDialog.show = false">
              <NavIcon name="close" :size="18" />
            </button>
          </header>

          <div class="modal-body">
            <label class="field-label" for="reject-comment-input">驳回意见（必填）</label>
            <textarea
              id="reject-comment-input"
              v-model="rejectDialog.comment"
              rows="3"
              class="field-textarea"
              placeholder="请说明驳回原因，例如：名额调整幅度过大或与学院规定不符"
              autofocus
            ></textarea>
            <p v-if="rejectDialog.error" class="field-error" role="alert">
              {{ rejectDialog.error }}
            </p>
          </div>

          <footer class="modal-actions">
            <button type="button" class="btn-ghost" @click="rejectDialog.show = false">取消</button>
            <button type="submit" class="btn-danger">确认驳回</button>
          </footer>
        </form>
      </div>
    </Transition>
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

.seg-count.attention {
  padding: 0 6px;
  border-radius: 999px;
  background-color: var(--warning);
  color: #ffffff;
  font-weight: 600;
}

.request-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.request-card {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.req-title-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.req-title-line h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
}

.req-meta {
  margin-top: 8px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13px;
  color: var(--text-secondary);
}

.req-meta strong {
  color: var(--text-primary);
  font-weight: 500;
}

.diff-box {
  padding: 12px 16px;
  border-radius: 10px;
  background-color: #f8fafb;
  border: 1px solid #eef2f5;
}

.diff-heading {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.diff-empty {
  font-size: 13px;
  color: var(--text-muted);
}

.diff-rows {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.diff-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
}

.diff-field {
  min-width: 84px;
  font-weight: 600;
  color: var(--text-primary);
}

.diff-before {
  padding: 2px 8px;
  border-radius: 5px;
  background-color: #fff1f0;
  color: #cf1322;
  text-decoration: line-through;
}

.diff-arrow {
  color: var(--text-muted);
}

.diff-after {
  padding: 2px 8px;
  border-radius: 5px;
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  font-weight: 600;
}

.req-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.req-reviewed {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 12.5px;
  color: var(--text-muted);
}

.req-reviewed strong {
  color: var(--text-secondary);
}

.btn-danger-outline {
  height: 32px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid #fecaca;
  background-color: #ffffff;
  color: var(--danger);
  font-size: 13px;
  font-weight: 500;
}

.btn-danger-outline:hover {
  background-color: var(--danger-soft);
  border-color: var(--danger);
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

/* Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(17, 24, 39, 0.52);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 160;
}

.modal-panel {
  width: 100%;
  max-width: 440px;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
  overflow: hidden;
}

.modal-head {
  padding: 18px 22px 14px;
  border-bottom: 1px solid var(--border-light);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.modal-head h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
}

.modal-head p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--brand-dark);
}

.close-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  color: var(--text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background-color: #f3f4f6;
  color: var(--text-primary);
}

.modal-body {
  padding: 18px 22px;
}

.field-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.field-textarea {
  width: 100%;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid #e3e7ed;
  font-size: 13.5px;
  line-height: 1.6;
  outline: none;
  resize: vertical;
}

.field-textarea:focus {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(0, 190, 189, 0.12);
}

.field-error {
  margin: 8px 0 0;
  font-size: 12.5px;
  color: var(--danger);
}

.modal-actions {
  padding: 12px 22px 18px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-danger {
  height: 38px;
  padding: 0 20px;
  border-radius: 8px;
  background-color: var(--danger);
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
}

.btn-danger:hover {
  opacity: 0.9;
}

.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.18s ease;
}

.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}
</style>
