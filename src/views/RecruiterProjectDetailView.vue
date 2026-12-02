<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  actOnApplicant,
  addSecondOwner,
  appStore,
  bindFirstOwner,
  canBindFirstOwner,
  canManageProject,
  computeApplicantScores,
  formatDateDeadline,
  getGradeOptions,
  getMyOwnerRole,
  getProjectPhaseInfo,
  isOfficialProject,
  isSupplementStatus,
  removeSecondOwner,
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
const stageFilter = ref('all') // 'all' | 'review' | 'supplement' | 'joined'
const firstOwnerNumber = ref('')
const secondOwnerNumber = ref('')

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
  mode: '', // 'reject' | 'suppReject' | 'removeOwner'
  title: '',
  message: '',
  confirmText: '确认',
  payload: null,
})

const project = computed(
  () => appStore.projects.find((p) => p.id === projectId.value) || null,
)

const canManage = computed(() => canManageProject(project.value))
const myOwnerRole = computed(() => getMyOwnerRole(project.value))
const phaseInfo = computed(() =>
  project.value
    ? getProjectPhaseInfo(project.value)
    : { phase: 'closed', label: '', supplementDaysLeft: 0 },
)
const secondOwners = computed(() => project.value?.second_owners || [])
const rawApplicants = computed(() => appStore.projectApplicants[projectId.value] || [])

const reviewCount = computed(
  () =>
    rawApplicants.value.filter((a) =>
      ['pending', 'interview', 'selected'].includes(a.application_status),
    ).length,
)

const supplementListCount = computed(
  () =>
    rawApplicants.value.filter((a) => isSupplementStatus(a.application_status)).length,
)

const joinedCount = computed(
  () =>
    rawApplicants.value.filter((a) => a.application_status === 'joined').length,
)

const sortOptions = [
  { value: 'applied', label: '默认（补录置顶/投递时间）' },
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

const visibleApplicants = computed(() => {
  const filtered = rawApplicants.value.filter((a) => {
    if (stageFilter.value === 'review') {
      return ['pending', 'interview', 'selected'].includes(a.application_status)
    }
    if (stageFilter.value === 'supplement') {
      return isSupplementStatus(a.application_status)
    }
    if (stageFilter.value === 'joined') {
      return a.application_status === 'joined'
    }
    return true
  })

  const enriched = filtered.map((a) => ({
    ...a,
    ...computeApplicantScores(a),
  }))

  const isSupplementPhase = phaseInfo.value.phase === 'supplement'

  return enriched.sort((a, b) => {
    // In supplement phase, pin supplement-list students to the top so responsible owners see them first
    if (isSupplementPhase && stageFilter.value !== 'joined') {
      const aPin = isSupplementStatus(a.application_status) ? 0 : 1
      const bPin = isSupplementStatus(b.application_status) ? 0 : 1
      if (aPin !== bPin) return aPin - bPin
    }

    if (sortMode.value === 'gpa') {
      return b.gpa_score - a.gpa_score || (a.preference_order || 99) - (b.preference_order || 99)
    }
    if (sortMode.value === 'preference') {
      return (a.preference_order || 99) - (b.preference_order || 99) || b.gpa_score - a.gpa_score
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
  return (
    appStore.constants.APPLICATION_STATUS[a.application_status] ||
    a.application_status
  )
}

function statusTone(a) {
  const key = a.application_status
  if (key === 'joined') return 'success'
  if (key === 'selected' || key === 'supp_admit_invited') return 'warning'
  if (key === 'interview' || key === 'supp_interview_invited' || key === 'supp_interviewing') return 'teal'
  if (key === 'waitlist') return 'warning'
  return 'neutral'
}

function handleBindFirstOwner() {
  if (bindFirstOwner(projectId.value, firstOwnerNumber.value)) {
    firstOwnerNumber.value = ''
  }
}

function handleAddSecondOwner() {
  if (addSecondOwner(projectId.value, secondOwnerNumber.value)) {
    secondOwnerNumber.value = ''
  }
}

function askRemoveOwner(owner) {
  confirmState.mode = 'removeOwner'
  confirmState.title = '移除第二责任人'
  confirmState.message = `确认移除第二责任人「${owner.name}（${owner.number}）」吗？`
  confirmState.confirmText = '确认移除'
  confirmState.payload = owner
  confirmState.show = true
}

function askReject(a) {
  confirmState.mode = 'reject'
  confirmState.title = a.is_supplement_apply ? '确认拒绝补录投递' : '确认拒绝学生投递'
  confirmState.message = a.is_supplement_apply
    ? `确认拒绝「${a.name}（${a.number}）」的补录投递吗？补录阶段新投递被拒绝后将直接移出本项目。`
    : `确认拒绝「${a.name}（${a.number}）」吗？首轮未通过选拔的学生将自动进入本项目补录名单（已落选待补录）。`
  confirmState.confirmText = '确认拒绝'
  confirmState.payload = a
  confirmState.show = true
}

function askSuppReject(a) {
  confirmState.mode = 'suppReject'
  confirmState.title = '确认拒绝入组'
  confirmState.message = `确认拒绝「${a.name}（${a.number}）」进入小组吗？拒绝后该生将离开本项目补录名单并释放志愿顺序。`
  confirmState.confirmText = '确认拒绝'
  confirmState.payload = a
  confirmState.show = true
}

function handleConfirmAction() {
  if (confirmState.mode === 'removeOwner' && confirmState.payload) {
    removeSecondOwner(projectId.value, confirmState.payload.user_id)
  } else if (confirmState.mode === 'reject' && confirmState.payload) {
    actOnApplicant(projectId.value, confirmState.payload.student_id, 'reject')
  } else if (confirmState.mode === 'suppReject' && confirmState.payload) {
    actOnApplicant(projectId.value, confirmState.payload.student_id, 'supp_reject')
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
      <router-link to="/managed" class="back-link">
        ← 返回负责的项目
      </router-link>
    </div>

    <!-- Project Overview & Ownership Card -->
    <section v-if="project" class="boss-card overview-card">
      <header class="overview-head">
        <div>
          <div class="title-line">
            <h1>{{ project.title }}</h1>
            <span class="status-chip teal">{{ project.type }}</span>
            <span
              class="status-chip"
              :class="isOfficialProject(project) ? 'success' : 'neutral'"
            >
              {{ isOfficialProject(project) ? '官方项目' : '非官方项目' }}
            </span>
            <span
              class="status-chip"
              :class="phaseInfo.phase === 'supplement' ? 'warning' : phaseInfo.phase === 'recruiting' ? 'success' : 'neutral'"
            >
              {{ phaseInfo.label }}
            </span>
            <span v-if="myOwnerRole" class="status-chip teal">我的角色：{{ myOwnerRole }}</span>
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

      <!-- Ownership Management Sub-panel -->
      <div v-if="canManage" class="managers-box">
        <div class="managers-head">
          <strong>责任人团队（第一 & 第二责任人均拥有全部最高管理权限）</strong>
          <span>仅有教师担任第一责任人的项目会被学校认定为官方项目</span>
        </div>

        <!-- First Owner Row -->
        <div class="owner-row">
          <span class="owner-label">第一责任人（仅教师）：</span>
          <div v-if="project.first_owner" class="owner-value">
            <span class="manager-pill official">
              <strong>{{ project.first_owner.name }}（{{ project.first_owner.number }}）</strong>
              <small>官方项目认定</small>
            </span>
          </div>
          <div v-else class="owner-bind-wrap">
            <span class="unofficial-note">暂未绑定（非官方项目）</span>
            <form
              v-if="canBindFirstOwner(project)"
              class="add-manager-form"
              @submit.prevent="handleBindFirstOwner"
            >
              <input
                v-model="firstOwnerNumber"
                type="text"
                class="mgr-input"
                placeholder="招募截止前补绑教师工号（如 T9001）"
              />
              <button type="submit" class="btn-primary btn-sm">绑定为官方项目</button>
            </form>
          </div>
        </div>

        <!-- Second Owners Row -->
        <div class="managers-body">
          <div class="owner-list-line">
            <span class="owner-label">第二责任人（可多人）：</span>
            <div v-if="secondOwners.length" class="manager-pills">
              <span v-for="m in secondOwners" :key="m.user_id" class="manager-pill">
                <span>{{ m.name }}（{{ m.number }}）</span>
                <button
                  type="button"
                  class="remove-mgr-btn"
                  title="移除第二责任人"
                  @click="askRemoveOwner(m)"
                >
                  ×
                </button>
              </span>
            </div>
            <span v-else class="no-manager-text">暂无第二责任人</span>
          </div>

          <form class="add-manager-form" @submit.prevent="handleAddSecondOwner">
            <input
              v-model="secondOwnerNumber"
              type="text"
              class="mgr-input"
              placeholder="添加学号 / 工号（如 S9002）"
            />
            <button type="submit" class="btn-secondary btn-sm">添加第二责任人</button>
          </form>
        </div>
      </div>
    </section>

    <section v-else class="boss-card empty-card">
      <h2>未找到该项目</h2>
      <p>该项目可能已被移除，请返回「负责的项目」。</p>
    </section>

    <!-- Supplement Phase Highlight Banner -->
    <div v-if="project && phaseInfo.phase === 'supplement'" class="supplement-banner" role="status">
      <NavIcon name="clock" :size="17" />
      <span>
        <strong>已自动进入 5 日补录阶段（剩 {{ phaseInfo.supplementDaysLeft }} 天）：</strong>
        首轮「已落选待补录」同学已自动置顶显示，您可直接发起<strong>补录面试邀请</strong>或<strong>补录入组邀约</strong>；补录期新投递的同学按正常流程筛选。
      </span>
    </div>

    <!-- Filter & Sort Toolbar -->
    <div v-if="project" class="sort-toolbar">
      <div class="segmented-control" role="group" aria-label="候选人阶段筛选">
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: stageFilter === 'all' }"
          @click="stageFilter = 'all'"
        >
          全部（{{ rawApplicants.length }}）
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: stageFilter === 'review' }"
          @click="stageFilter = 'review'"
        >
          待审核 / 面试 / 待确认（{{ reviewCount }}）
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: stageFilter === 'supplement' }"
          @click="stageFilter = 'supplement'"
        >
          补录名单（{{ supplementListCount }}）
        </button>
        <button
          type="button"
          class="segmented-btn"
          :class="{ active: stageFilter === 'joined' }"
          @click="stageFilter = 'joined'"
        >
          已入组（{{ joinedCount }}）
        </button>
      </div>

      <div class="sort-right">
        <span class="sort-label">排序：</span>
        <BossSelect
          v-model="sortMode"
          variant="pill"
          placeholder="默认排序"
          :options="sortOptions"
        />
      </div>
    </div>

    <!-- Applicants List -->
    <div v-if="project && visibleApplicants.length === 0" class="boss-card empty-card">
      <div class="empty-icon">
        <NavIcon name="users" :size="26" />
      </div>
      <h2>当前筛选下暂无学生</h2>
      <p>学生投递或进入补录名单后，将在这里实时展示并可进行面试、选拔或邀约操作。</p>
    </div>

    <div v-else-if="project" class="applicant-list">
      <article
        v-for="a in visibleApplicants"
        :key="a.application_id"
        class="boss-card applicant-card"
        :class="{
          pinned: phaseInfo.phase === 'supplement' && isSupplementStatus(a.application_status),
        }"
      >
        <header class="cand-head">
          <div class="cand-identity">
            <span class="cand-avatar" aria-hidden="true">{{ a.name.slice(0, 1) }}</span>
            <div>
              <div class="cand-name-row">
                <h3>{{ a.name }}</h3>
                <span class="cand-number">{{ a.number }}</span>
                <span class="status-chip" :class="statusTone(a)">{{ statusLabel(a) }}</span>
                <span
                  v-if="phaseInfo.phase === 'supplement' && isSupplementStatus(a.application_status)"
                  class="status-chip warning"
                >
                  补录名单置顶
                </span>
                <span v-if="a.is_supplement_apply" class="status-chip teal">
                  补录阶段新投
                </span>
              </div>
              <div class="cand-sub">
                {{ a.major || '未填专业' }} · {{ a.grade || '未填年级' }}
                <template v-if="a.preference_order"> · 志愿顺序 {{ a.preference_order }}</template>
                · 入组 {{ a.joined_group_count || 0 }} 组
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
          <!-- Round 1 or Supplement-stage new application normal screening -->
          <template v-if="a.application_status === 'pending' || a.application_status === 'interview'">
            <button
              v-if="project.has_interview && a.application_status === 'pending'"
              type="button"
              class="btn-secondary btn-sm"
              @click="actOnApplicant(projectId, a.student_id, 'interview')"
            >
              设为待面试
            </button>
            <button
              type="button"
              class="btn-primary btn-sm"
              @click="actOnApplicant(projectId, a.student_id, 'select')"
            >
              通过选拔
            </button>
            <button
              type="button"
              class="btn-danger-outline btn-sm"
              @click="askReject(a)"
            >
              拒绝
            </button>
          </template>

          <span v-else-if="a.application_status === 'selected'" class="status-chip warning">
            已通过选拔 · 等待学生确认入组
          </span>

          <!-- Waitlist (first-round rejected student) actions -->
          <template v-else-if="a.application_status === 'waitlist'">
            <template v-if="phaseInfo.phase === 'supplement'">
              <button
                type="button"
                class="btn-secondary btn-sm"
                @click="actOnApplicant(projectId, a.student_id, 'supp_interview')"
              >
                发起补录面试邀请
              </button>
              <button
                type="button"
                class="btn-primary btn-sm"
                @click="actOnApplicant(projectId, a.student_id, 'supp_admit')"
              >
                直接发起入组邀请
              </button>
            </template>
            <span v-else class="status-chip neutral">
              已在补录名单 · 项目招募截止进入 5 日补录期后可发起邀约
            </span>
          </template>

          <span v-else-if="a.application_status === 'supp_interview_invited'" class="status-chip teal">
            已发送补录面试邀请 · 等待学生回应
          </span>

          <template v-else-if="a.application_status === 'supp_interviewing'">
            <button
              type="button"
              class="btn-primary btn-sm"
              @click="actOnApplicant(projectId, a.student_id, 'supp_admit')"
            >
              同意入组（发入组邀请）
            </button>
            <button
              type="button"
              class="btn-danger-outline btn-sm"
              @click="askSuppReject(a)"
            >
              拒绝入组
            </button>
          </template>

          <span v-else-if="a.application_status === 'supp_admit_invited'" class="status-chip warning">
            已发补录入组邀约 · 等待学生确认
          </span>

          <span v-else-if="a.application_status === 'joined'" class="status-chip success">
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
                发布 30 分钟内修改直接生效，超时自动转为提交变更申请待管理员审批。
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
              <p>申请延长项目招募截止时间，提交后由管理员审批。</p>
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
  margin-bottom: 16px;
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
  gap: 8px;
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
  gap: 14px 18px;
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
  padding: 16px 18px;
  border-radius: 10px;
  background-color: #f8fafb;
  border: 1px solid #eef2f5;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.managers-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.managers-head strong {
  font-size: 13.5px;
  color: var(--text-primary);
}

.managers-head span {
  font-size: 12px;
  color: var(--text-muted);
}

.owner-row,
.managers-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 14px;
}

.owner-list-line,
.owner-bind-wrap {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 10px;
}

.owner-label {
  font-size: 12.8px;
  font-weight: 600;
  color: var(--text-secondary);
}

.unofficial-note {
  font-size: 12.5px;
  color: #d97706;
  background-color: #fffbeb;
  border: 1px solid #fde68a;
  padding: 3px 10px;
  border-radius: 999px;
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

.manager-pill.official {
  border-color: #a7f3d0;
  background-color: #ecfdf5;
  color: #047857;
}

.manager-pill.official small {
  font-size: 11px;
  opacity: 0.85;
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
  flex-wrap: wrap;
  gap: 8px;
}

.mgr-input {
  width: 240px;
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

.supplement-banner {
  margin-bottom: 16px;
  padding: 13px 16px;
  border-radius: 10px;
  background-color: #fffbeb;
  border: 1px solid #fde68a;
  color: #92400e;
  font-size: 13px;
  line-height: 1.6;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.sort-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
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

.applicant-card.pinned {
  border-color: #f59e0b;
  box-shadow: 0 6px 20px rgba(245, 158, 11, 0.12);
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
  font-weight: 700;
  color: var(--text-primary);
}

.cand-number {
  font-size: 12px;
  color: var(--text-muted);
}

.cand-sub {
  margin-top: 4px;
  font-size: 12.8px;
  color: var(--text-secondary);
}

.cand-scores {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.score-pill {
  font-size: 12px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 6px;
  background-color: #f3f4f6;
  color: #374151;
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
  background-color: #f3f4f6;
  color: #4b5563;
}

.tag-pill.skill {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  font-weight: 500;
}

.cand-statements {
  padding: 11px 14px;
  border-radius: 8px;
  background-color: #f8fafb;
  font-size: 13px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.cand-statements p {
  margin: 0;
}

.cand-statements strong {
  color: var(--text-primary);
}

.cand-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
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
  max-height: 92vh;
  overflow-y: auto;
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
  padding: 12px 24px 20px;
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

@media (max-width: 720px) {
  .modal-grid {
    grid-template-columns: 1fr;
  }

  .mgr-input {
    width: 100%;
    font-size: 16px;
  }

  .segmented-control {
    max-width: 100%;
    overflow-x: auto;
  }
}
</style>
