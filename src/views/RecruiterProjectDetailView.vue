<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  actOnApplicant,
  addProjectManager,
  appStore,
  canManageProject,
  computeApplicantScores,
  formatDateDeadline,
  getGradeOptions,
  removeProjectManager,
  roomState,
  showToast,
  submitExtensionRequest,
  updateProjectOrRequestChange,
} from '../stores/appStore'
import BossSelect from '../components/BossSelect.vue'
import BossMultiSelect from '../components/BossMultiSelect.vue'
import BossDatePicker from '../components/BossDatePicker.vue'
import BossTagSelect from '../components/BossTagSelect.vue'
import BossConfirmDialog from '../components/BossConfirmDialog.vue'
import NavIcon from '../components/NavIcon.vue'

function parseGradeReq(gradeReq) {
  const raw = String(gradeReq || '').trim()
  if (!raw || raw === '不限') return []
  return raw
    .split(/[,，、;；\s]+/)
    .map((item) => item.trim())
    .filter((item) => item && item !== '不限')
}

const route = useRoute()
const projectId = computed(() => Number(route.params.id))

const sortMode = ref('applied')
const managerNumber = ref('')

const showEditModal = ref(false)
const showExtendModal = ref(false)

const editForm = reactive({
  title: '',
  type: '科研',
  directions: [],
  grades: [],
  quota: 1,
  gpa_req: '不限',
  cet_req: '不限',
  deadline: '',
  contact_email: '',
  provides_workstation: false,
  project_contact: '',
  description: '',
  has_interview: false,
})

const extendForm = reactive({
  deadline: '',
  reason: '',
})

const confirmState = reactive({
  show: false,
  mode: '', // 'reject' | 'removeManager'
  title: '',
  message: '',
  confirmText: '确认',
  payload: null,
})

const project = computed(() =>
  appStore.projects.find((p) => p.id === projectId.value) || null,
)

const canManage = computed(() => canManageProject(project.value))
const managers = computed(() => appStore.projectManagers[projectId.value] || [])
const rawApplicants = computed(() => appStore.projectApplicants[projectId.value] || [])

const inFlightCount = computed(() =>
  rawApplicants.value.filter((a) =>
    ['pending', 'interview', 'admitted'].includes(a.application_status) &&
    a.admission_status !== 'joined',
  ).length,
)

const sortOptions = [
  { value: 'applied', label: '默认（投递时间）' },
  { value: 'gpa', label: '绩点排名' },
  { value: 'preference', label: '志愿顺序' },
  { value: 'groups', label: '入组组数' },
  { value: 'composite', label: '综合排序' },
]

const gradeOptions = computed(() => getGradeOptions())
const typeOptions = computed(() =>
  appStore.constants.PROJECT_TYPES.map((t) => ({ value: t, label: t })),
)
const gpaOptions = computed(() =>
  appStore.constants.GPA_LEVELS.map((g) => ({ value: g, label: g })),
)
const cetOptions = computed(() =>
  appStore.constants.CET_LEVELS.map((c) => ({ value: c, label: c })),
)
const directionPresets = computed(() => appStore.constants.DIRECTION_PRESETS || [])

const sortedApplicants = computed(() => {
  const enriched = rawApplicants.value.map((a) => ({
    ...a,
    ...computeApplicantScores(a),
  }))

  return enriched.sort((a, b) => {
    if (sortMode.value === 'gpa') {
      return b.gpa_score - a.gpa_score || a.preference_order - b.preference_order
    }
    if (sortMode.value === 'preference') {
      return a.preference_order - b.preference_order || b.gpa_score - a.gpa_score
    }
    if (sortMode.value === 'groups') {
      return a.joined_group_count - b.joined_group_count || b.gpa_score - a.gpa_score
    }
    if (sortMode.value === 'composite') {
      return b.composite_score - a.composite_score
    }
    return String(a.applied_at || '').localeCompare(String(b.applied_at || ''))
  })
})

function statusLabel(a) {
  const key = a.admission_status || a.application_status
  return (
    appStore.constants.ADMISSION_STATUS[key] ||
    appStore.constants.APPLICATION_STATUS[key] ||
    key
  )
}

function statusTone(a) {
  const key = a.admission_status || a.application_status
  if (key === 'joined') return 'success'
  if (key === 'pending_confirm' || key === 'admitted') return 'warning'
  if (key === 'interview') return 'teal'
  if (key === 'rejected' || key === 'declined') return 'danger'
  return 'neutral'
}

function handleAddManager() {
  if (addProjectManager(projectId.value, managerNumber.value)) {
    managerNumber.value = ''
  }
}

function askRemoveManager(m) {
  confirmState.mode = 'removeManager'
  confirmState.title = '移除项目负责人'
  confirmState.message = `确认移除项目负责人「${m.name}（${m.number}）」吗？`
  confirmState.confirmText = '确认移除'
  confirmState.payload = m
  confirmState.show = true
}

function askReject(a) {
  confirmState.mode = 'reject'
  confirmState.title = '确认拒绝学生投递'
  confirmState.message = a.is_supplement_apply
    ? `确认拒绝「${a.name}（${a.number}）」的补录投递吗？补录阶段投递被拒绝后不会进入补录池。`
    : `确认拒绝「${a.name}（${a.number}）」的投递吗？拒绝后该学生将进入本项目补录池。`
  confirmState.confirmText = '确认拒绝'
  confirmState.payload = a
  confirmState.show = true
}

function handleConfirmAction() {
  if (confirmState.mode === 'removeManager' && confirmState.payload) {
    removeProjectManager(projectId.value, confirmState.payload.user_id)
  } else if (confirmState.mode === 'reject' && confirmState.payload) {
    actOnApplicant(projectId.value, confirmState.payload.student_id, 'reject')
  }
  confirmState.show = false
  confirmState.payload = null
}

function openEditModal() {
  if (!project.value) return
  Object.assign(editForm, {
    title: project.value.title,
    type: project.value.type,
    directions: [...(project.value.directions || [])],
    grades: parseGradeReq(project.value.grade_req),
    quota: project.value.quota,
    gpa_req: project.value.gpa_req || '不限',
    cet_req: project.value.cet_req || '不限',
    deadline: project.value.deadline
      ? String(project.value.deadline).slice(0, 10)
      : '',
    contact_email: project.value.contact_email || '',
    provides_workstation: Boolean(project.value.provides_workstation),
    project_contact: project.value.project_contact || '',
    description: project.value.description || '',
    has_interview: Boolean(project.value.has_interview),
  })
  showEditModal.value = true
}

function submitEdit() {
  if (!String(editForm.title || '').trim()) {
    showToast('请填写项目名称', 'error')
    return
  }
  const quota = Number(editForm.quota)
  if (!Number.isInteger(quota) || quota < 1) {
    showToast('名额必须为不少于 1 的整数', 'error')
    return
  }
  const contactEmail = String(editForm.contact_email || '').trim()
  if (!contactEmail) {
    showToast('请填写导师联系方式（邮箱）', 'error')
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    showToast('请填写有效的邮箱地址', 'error')
    return
  }
  const result = updateProjectOrRequestChange(projectId.value, {
    ...editForm,
    quota,
    contact_email: contactEmail,
    grade_req: editForm.grades.length ? editForm.grades.join(', ') : '不限',
    directions: editForm.directions,
  })
  if (result) {
    showEditModal.value = false
  }
}

function openExtendModal() {
  extendForm.deadline = ''
  extendForm.reason = ''
  showExtendModal.value = true
}

function submitExtend() {
  if (submitExtensionRequest(projectId.value, extendForm)) {
    showExtendModal.value = false
  }
}

function handleEsc(event) {
  if (event.key === 'Escape') {
    showEditModal.value = false
    showExtendModal.value = false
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
  <section class="recruiter-detail-page">
    <div class="back-bar">
      <router-link to="/recruiter/home" class="back-link">
        ← 返回我发布的项目
      </router-link>
    </div>

    <!-- Project Overview & Management Card -->
    <section v-if="project" class="boss-card overview-card">
      <header class="overview-head">
        <div>
          <div class="title-line">
            <h1>{{ project.title }}</h1>
            <span class="status-chip teal">{{ project.type }}</span>
            <span
              class="status-chip"
              :class="roomState(project) === '报名中' ? 'success' : 'neutral'"
            >
              {{ roomState(project) }}
            </span>
          </div>

          <p class="overview-meta">
            <span>名额：<strong>{{ project.committed }}/{{ project.quota }}</strong></span>
            <span>绩点要求：<strong>{{ project.gpa_req }}</strong></span>
            <span>四六级：<strong>{{ project.cet_req }}</strong></span>
            <span>工位：<strong>{{ project.provides_workstation ? '提供' : '不提供' }}</strong></span>
            <span>截止：<strong>{{ formatDateDeadline(project.deadline) }}</strong></span>
            <span v-if="project.contact_email">
              联系邮箱：<strong>{{ project.contact_email }}</strong>
            </span>
            <span v-if="project.project_contact">
              项目联系方式：<strong>{{ project.project_contact }}</strong>
            </span>
            <span v-if="project.backing_teacher_name">
              背书教师：<strong>{{ project.backing_teacher_name }}</strong>
            </span>
            <span>在途投递：<strong>{{ inFlightCount }} 份</strong></span>
          </p>
        </div>

        <div v-if="canManage" class="manage-actions">
          <button type="button" class="btn-secondary btn-sm" @click="openEditModal">
            修改项目要求
          </button>
          <button type="button" class="btn-ghost btn-sm" @click="openExtendModal">
            申请延期
          </button>
        </div>
      </header>

      <!-- Project Managers Sub-panel -->
      <div v-if="canManage" class="managers-box">
        <div class="managers-head">
          <strong>项目负责人</strong>
          <span>负责人仅可查看本项目投递学生，不具备面试/录取权限</span>
        </div>

        <div class="managers-body">
          <div v-if="managers.length" class="manager-pills">
            <span v-for="m in managers" :key="m.id" class="manager-pill">
              <span>{{ m.name }}（{{ m.number }}）</span>
              <button
                type="button"
                class="remove-mgr-btn"
                title="移除负责人"
                @click="askRemoveManager(m)"
              >
                ×
              </button>
            </span>
          </div>
          <span v-else class="no-manager-text">暂无指派负责人</span>

          <form class="add-manager-form" @submit.prevent="handleAddManager">
            <input
              v-model="managerNumber"
              type="text"
              class="mgr-input"
              placeholder="输入学号 / 工号（如 S9002）"
            />
            <button type="submit" class="btn-secondary btn-sm">添加负责人</button>
          </form>
        </div>
      </div>
    </section>

    <section v-else class="boss-card empty-card">
      <h2>未找到该项目</h2>
      <p>该项目可能已被移除，请返回项目列表。</p>
    </section>

    <!-- Sort & Candidate Count Bar -->
    <div v-if="project" class="sort-toolbar">
      <div class="sort-left">
        <h2>投递学生（{{ sortedApplicants.length }} 人）</h2>
        <span v-if="sortMode === 'composite'" class="status-chip warning">
          权重待定（演示 5:3:2）
        </span>
      </div>

      <div class="sort-right">
        <span class="sort-label">排序方式：</span>
        <BossSelect
          v-model="sortMode"
          variant="pill"
          placeholder="默认排序"
          :options="sortOptions"
        />
      </div>
    </div>

    <!-- Applicants List -->
    <div v-if="project && sortedApplicants.length === 0" class="boss-card empty-card">
      <div class="empty-icon">
        <NavIcon name="users" :size="26" />
      </div>
      <h2>还没有学生投递该项目</h2>
      <p>学生提交投递后，将在这里显示其详细简历画像与评分。</p>
    </div>

    <div v-else-if="project" class="applicant-list">
      <article
        v-for="a in sortedApplicants"
        :key="a.application_id"
        class="boss-card applicant-card"
      >
        <header class="cand-head">
          <div class="cand-identity">
            <span class="cand-avatar" aria-hidden="true">{{ a.name.slice(0, 1) }}</span>
            <div>
              <div class="cand-name-row">
                <h3>{{ a.name }}</h3>
                <span class="cand-number">{{ a.number }}</span>
                <span class="status-chip" :class="statusTone(a)">{{ statusLabel(a) }}</span>
                <span v-if="a.is_supplement_apply" class="status-chip teal">补录阶段投递</span>
              </div>
              <div class="cand-sub">
                {{ a.major || '未填专业' }} · {{ a.grade || '未填年级' }} · 志愿顺序 {{ a.preference_order }} · 入组 {{ a.joined_group_count }} 组
              </div>
            </div>
          </div>

          <div class="cand-scores">
            <span class="status-chip success">绩点：{{ a.gpa_rank || '未填' }}</span>
            <span class="status-chip warning">四六级：{{ a.cet_level || '未填' }}</span>
            <span v-if="sortMode === 'gpa' || sortMode === 'composite'" class="score-pill">
              绩点分 {{ a.gpa_score }}
            </span>
            <span v-if="sortMode === 'composite'" class="score-pill composite">
              综合 {{ a.composite_score }}
            </span>
          </div>
        </header>

        <div class="cand-tags">
          <span v-for="s in a.skills" :key="`s-${s}`" class="tag-pill skill">技能 · {{ s }}</span>
          <span v-for="i in a.interests" :key="`i-${i}`" class="tag-pill">兴趣 · {{ i }}</span>
        </div>

        <div class="cand-statements">
          <p class="intro-line"><strong>自我介绍：</strong>{{ a.self_intro || '未填写' }}</p>
        </div>

        <footer v-if="canManage" class="cand-actions">
          <template v-if="a.application_status !== 'rejected' && a.admission_status !== 'joined' && a.admission_status !== 'declined'">
            <button
              v-if="a.application_status !== 'interview' && a.application_status !== 'admitted'"
              type="button"
              class="btn-secondary btn-sm"
              @click="actOnApplicant(projectId, a.student_id, 'interview')"
            >
              标记面试
            </button>
            <button
              v-if="a.application_status !== 'admitted'"
              type="button"
              class="btn-primary btn-sm"
              @click="actOnApplicant(projectId, a.student_id, 'admit')"
            >
              录取
            </button>
            <button
              type="button"
              class="btn-danger-outline btn-sm"
              @click="askReject(a)"
            >
              拒绝
            </button>
          </template>

          <span v-else-if="a.admission_status === 'joined'" class="status-chip success">
            已入组
          </span>
        </footer>
      </article>
    </div>

    <!-- Edit Project Modal -->
    <Transition name="dialog-fade">
      <div v-if="showEditModal" class="modal-backdrop" @click.self="showEditModal = false">
        <form class="modal-panel large" @submit.prevent="submitEdit">
          <header class="modal-head">
            <div>
              <h2>修改项目要求</h2>
              <p>
                当前有 {{ inFlightCount }} 份在途投递，直接修改将批量退回。发布 30 分钟内直接生效，超时自动转为提交变更申请。
              </p>
            </div>
            <button type="button" class="close-btn" @click="showEditModal = false">
              <NavIcon name="close" :size="18" />
            </button>
          </header>

          <div class="modal-grid">
            <div class="form-field">
              <label class="field-label">
                项目名称<span class="req-star" aria-hidden="true">*</span>
              </label>
              <input v-model="editForm.title" type="text" class="field-input" />
            </div>
            <div class="form-field">
              <label class="field-label">
                项目类型<span class="req-star" aria-hidden="true">*</span>
              </label>
              <BossSelect v-model="editForm.type" :options="typeOptions" />
            </div>
            <div class="form-field">
              <label class="field-label">方向标签</label>
              <BossTagSelect
                v-model="editForm.directions"
                :presets="directionPresets"
                placeholder="选择或输入方向标签，按回车添加"
              />
            </div>
            <div class="form-field">
              <label class="field-label">年级要求（可多选）</label>
              <BossMultiSelect
                v-model="editForm.grades"
                :options="gradeOptions"
                unrestricted-label="不限"
              />
            </div>
            <div class="form-field">
              <label class="field-label">
                名额<span class="req-star" aria-hidden="true">*</span>
              </label>
              <input v-model.number="editForm.quota" type="number" min="1" class="field-input" />
            </div>
            <div class="form-field">
              <label class="field-label">报名截止时间（默认当日 24:00 截止）</label>
              <BossDatePicker v-model="editForm.deadline" />
            </div>
            <div class="form-field">
              <label class="field-label">绩点要求</label>
              <BossSelect v-model="editForm.gpa_req" :options="gpaOptions" />
            </div>
            <div class="form-field">
              <label class="field-label">四六级要求</label>
              <BossSelect v-model="editForm.cet_req" :options="cetOptions" />
            </div>
            <div class="form-field">
              <label class="field-label">
                联系方式（邮箱）<span class="req-star" aria-hidden="true">*</span>
              </label>
              <input
                v-model="editForm.contact_email"
                type="email"
                class="field-input"
                placeholder="如：zhangming@cs.edu.cn"
              />
            </div>
            <div class="form-field">
              <label class="field-label">项目联系方式（可选）</label>
              <input
                v-model="editForm.project_contact"
                type="text"
                class="field-input"
                placeholder="如：qq群号"
              />
            </div>
            <div class="form-field full-span">
              <label class="field-label">项目介绍</label>
              <textarea v-model="editForm.description" rows="3" class="field-textarea"></textarea>
            </div>
            <div class="form-field full-span">
              <div class="checkbox-row">
                <label class="boss-checkbox">
                  <input v-model="editForm.has_interview" type="checkbox" />
                  <span class="checkbox-box" aria-hidden="true"></span>
                  <span>该项目有面试环节</span>
                </label>

                <label class="boss-checkbox">
                  <input v-model="editForm.provides_workstation" type="checkbox" />
                  <span class="checkbox-box" aria-hidden="true"></span>
                  <span>该项目提供工位</span>
                </label>
              </div>
            </div>
          </div>

          <footer class="modal-actions">
            <button type="button" class="btn-ghost" @click="showEditModal = false">取消</button>
            <button type="submit" class="btn-primary">保存修改</button>
          </footer>
        </form>
      </div>
    </Transition>

    <!-- Extension Request Modal -->
    <Transition name="dialog-fade">
      <div v-if="showExtendModal" class="modal-backdrop" @click.self="showExtendModal = false">
        <form class="modal-panel" @submit.prevent="submitExtend">
          <header class="modal-head">
            <div>
              <h2>申请延期</h2>
              <p>仅在报名截止后、且尚未进入补录时可申请延长报名截止时间。</p>
            </div>
            <button type="button" class="close-btn" @click="showExtendModal = false">
              <NavIcon name="close" :size="18" />
            </button>
          </header>

          <div class="modal-stack">
            <div class="form-field">
              <label class="field-label">
                新的报名截止时间（默认当日 24:00 截止）<span class="req-star" aria-hidden="true">*</span>
              </label>
              <BossDatePicker v-model="extendForm.deadline" />
            </div>
            <div class="form-field">
              <label class="field-label">延期原因（可选）</label>
              <input
                v-model="extendForm.reason"
                type="text"
                class="field-input"
                placeholder="如：项目仍在招募中"
              />
            </div>
          </div>

          <footer class="modal-actions">
            <button type="button" class="btn-ghost" @click="showExtendModal = false">取消</button>
            <button type="submit" class="btn-primary">提交申请</button>
          </footer>
        </form>
      </div>
    </Transition>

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
.back-bar {
  margin-bottom: 14px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-secondary);
  padding: 6px 12px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.85);
  border: 1px solid var(--border-light);
  transition: color 0.16s ease, border-color 0.16s ease;
}

.back-link:hover {
  color: var(--brand-dark);
  border-color: var(--brand-border);
}

.overview-card {
  padding: 22px 26px;
  margin-bottom: 18px;
}

.overview-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.title-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.title-line h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.overview-meta {
  margin: 10px 0 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13px;
  color: var(--text-secondary);
}

.overview-meta strong {
  color: var(--text-primary);
}

.manage-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.managers-box {
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: 10px;
  background-color: #f8fafb;
  border: 1px solid #eef2f5;
}

.managers-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.managers-head strong {
  font-size: 13.5px;
  color: var(--text-primary);
}

.managers-head span {
  font-size: 12px;
  color: var(--text-muted);
}

.managers-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.manager-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.manager-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background-color: #ffffff;
  border: 1px solid #dce5ea;
  font-size: 12.5px;
  color: var(--text-primary);
}

.remove-mgr-btn {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: #fee2e2;
  color: var(--danger);
  font-size: 12px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.no-manager-text {
  font-size: 12.5px;
  color: var(--text-muted);
}

.add-manager-form {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mgr-input {
  width: 210px;
  height: 32px;
  padding: 0 11px;
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  background-color: #ffffff;
  font-size: 13px;
  outline: none;
}

.mgr-input:focus {
  border-color: var(--brand);
}

.sort-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
}

.sort-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-left h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
}

.sort-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-label {
  font-size: 13px;
  color: var(--text-secondary);
}

.applicant-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.applicant-card {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.cand-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.cand-identity {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cand-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #00bebd, #009293);
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cand-name-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.cand-name-row h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.cand-number {
  font-size: 12.5px;
  color: var(--text-muted);
}

.cand-sub {
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.cand-scores {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.score-pill {
  padding: 2px 9px;
  border-radius: 6px;
  background-color: #f3f4f6;
  color: #374151;
  font-size: 12px;
  font-weight: 600;
}

.score-pill.composite {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.cand-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-pill {
  font-size: 12px;
  padding: 3px 9px;
  border-radius: 6px;
  background-color: #f4f5f7;
  color: var(--text-secondary);
}

.tag-pill.skill {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.cand-statements {
  padding: 12px 14px;
  border-radius: 8px;
  background-color: #f8fafb;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cand-statements p {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: #4b5563;
}

.cand-statements strong {
  color: var(--text-primary);
}

.cand-actions {
  display: flex;
  align-items: center;
  gap: 10px;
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
  transition: background-color 0.15s ease, border-color 0.15s ease;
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

/* Modals */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(17, 24, 39, 0.52);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 155;
}

.modal-panel {
  width: 100%;
  max-width: 460px;
  overflow: visible;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
}

.modal-panel.large {
  max-width: 680px;
}

.modal-head {
  padding: 20px 24px 14px;
  border-bottom: 1px solid var(--border-light);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.modal-head h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.modal-head p {
  margin: 5px 0 0;
  font-size: 12.5px;
  color: var(--text-muted);
  line-height: 1.5;
}

.close-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  color: var(--text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.close-btn:hover {
  background-color: #f3f4f6;
  color: var(--text-primary);
}

.modal-grid {
  padding: 20px 24px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 18px;
}

.modal-stack {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-field {
  display: flex;
  flex-direction: column;
}

.form-field.full-span {
  grid-column: 1 / -1;
}

.field-label {
  font-size: 13px;
  font-weight: 500;
  color: #4b5563;
  margin-bottom: 6px;
}

.field-input {
  height: 42px;
  border-radius: 10px;
  border: 1px solid #e3e7ed;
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

.intro-line {
  white-space: pre-line;
}

.checkbox-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 24px;
}

.boss-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 13.5px;
  color: var(--text-primary);
  cursor: pointer;
}

.boss-checkbox input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.checkbox-box {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 1.5px solid #cbd5e1;
  background-color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.boss-checkbox input:checked + .checkbox-box {
  border-color: var(--brand);
  background-color: var(--brand);
}

.boss-checkbox input:checked + .checkbox-box::after {
  content: '';
  width: 5px;
  height: 9px;
  border: solid #ffffff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg) translate(-1px, -1px);
}

.modal-actions {
  padding: 14px 24px 20px;
  border-top: 1px solid var(--border-light);
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.18s ease;
}

.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}

@media (max-width: 680px) {
  .modal-panel {
    max-height: 90vh;
    overflow-y: auto;
  }

  .modal-grid {
    grid-template-columns: 1fr;
  }
}
</style>
