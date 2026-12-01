<script setup>
import { computed, reactive, ref } from 'vue'
import {
  appStore,
  createProject,
  formatDateDeadline,
  getGradeOptions,
  roomState,
} from '../stores/appStore'
import BossSelect from '../components/BossSelect.vue'
import BossMultiSelect from '../components/BossMultiSelect.vue'
import BossDatePicker from '../components/BossDatePicker.vue'
import BossTagSelect from '../components/BossTagSelect.vue'
import NavIcon from '../components/NavIcon.vue'

function defaultForm() {
  return {
    title: '',
    type: '科研',
    directions: [],
    grades: [],
    quota: 3,
    gpa_req: '不限',
    cet_req: '不限',
    deadline: '',
    contact_email: '',
    provides_workstation: false,
    project_contact: '',
    description: '',
    has_interview: false,
    backingTeacherNumber: '',
  }
}

const showForm = ref(false)
const creating = ref(false)
const form = reactive(defaultForm())

const user = computed(() => appStore.user)
const isLeader = computed(() => user.value?.recruiter_kind === 'leader')

const myProjects = computed(() => {
  const uid = user.value?.id
  return appStore.projects.filter(
    (p) => p.recruiter_id === uid || p.backing_teacher_id === uid,
  )
})

const totalApplications = computed(() =>
  myProjects.value.reduce((sum, p) => sum + (Number(p.application_count) || 0), 0),
)

const totalCommitted = computed(() =>
  myProjects.value.reduce((sum, p) => sum + (Number(p.committed) || 0), 0),
)

const typeOptions = computed(() =>
  appStore.constants.PROJECT_TYPES.map((t) => ({ value: t, label: t })),
)

const gradeOptions = computed(() => getGradeOptions())

const gpaOptions = computed(() =>
  appStore.constants.GPA_LEVELS.map((g) => ({ value: g, label: g })),
)

const cetOptions = computed(() =>
  appStore.constants.CET_LEVELS.map((c) => ({ value: c, label: c })),
)

const directionPresets = computed(() => appStore.constants.DIRECTION_PRESETS || [])

function handleCreate() {
  if (creating.value) return
  creating.value = true
  setTimeout(() => {
    const created = createProject({
      ...form,
      grade_req: form.grades.length ? form.grades.join(', ') : '不限',
      directions: form.directions,
    })
    creating.value = false
    if (created) {
      Object.assign(form, defaultForm())
      showForm.value = false
    }
  }, 160)
}

function cancelForm() {
  Object.assign(form, defaultForm())
  showForm.value = false
}
</script>

<template>
  <section class="recruiter-home">
    <!-- Top Header Card matching reference -->
    <div class="boss-card header-action-card">
      <div class="header-copy">
        <h1>我发布的项目</h1>
        <div class="summary-pills">
          <span class="summary-pill">共 {{ myProjects.length }} 个项目</span>
          <span class="summary-pill">累计投递 {{ totalApplications }} 人</span>
          <span class="summary-pill">已占名额 {{ totalCommitted }}</span>
        </div>
      </div>

      <button
        type="button"
        class="btn-primary publish-toggle-btn"
        :aria-expanded="showForm"
        @click="showForm = !showForm"
      >
        <NavIcon :name="showForm ? 'close' : 'plus'" :size="16" />
        <span>{{ showForm ? '收起表单' : '发布项目' }}</span>
      </button>
    </div>

    <!-- Expandable Publish New Project Card -->
    <Transition name="form-slide">
      <section v-if="showForm" class="boss-card publish-card">
        <header class="publish-card-head">
          <div>
            <h2>发布新项目</h2>
            <p>带 <span class="req-star" aria-hidden="true">*</span> 为必填项，发布后 30 分钟内可直接修改要求。</p>
          </div>
          <span class="status-chip teal">
            {{ isLeader ? '团队负责人发布（需教师背书）' : '教师直接发布' }}
          </span>
        </header>

        <form class="publish-form" @submit.prevent="handleCreate">
          <div class="form-grid">
            <div class="form-field">
              <label class="field-label" for="proj-title">
                项目名称<span class="req-star" aria-hidden="true">*</span>
              </label>
              <input
                id="proj-title"
                v-model="form.title"
                type="text"
                class="field-input"
                placeholder="如：图像语义分割算法研究"
              />
            </div>

            <div class="form-field">
              <label class="field-label">
                项目类型<span class="req-star" aria-hidden="true">*</span>
              </label>
              <BossSelect
                v-model="form.type"
                placeholder="请选择项目类型"
                :options="typeOptions"
              />
            </div>

            <div v-if="isLeader" class="form-field">
              <label class="field-label" for="proj-backing">
                背书教师工号<span class="req-star" aria-hidden="true">*</span>
              </label>
              <input
                id="proj-backing"
                v-model="form.backingTeacherNumber"
                type="text"
                class="field-input"
                placeholder="如：T9001"
              />
            </div>

            <div class="form-field">
              <label class="field-label">方向标签</label>
              <BossTagSelect
                v-model="form.directions"
                :presets="directionPresets"
                placeholder="选择或输入方向标签，按回车添加"
              />
            </div>

            <div class="form-field">
              <label class="field-label">年级要求（可多选）</label>
              <BossMultiSelect
                v-model="form.grades"
                :options="gradeOptions"
                unrestricted-label="不限"
              />
            </div>

            <div class="form-field">
              <label class="field-label" for="proj-quota">
                名额<span class="req-star" aria-hidden="true">*</span>
              </label>
              <input
                id="proj-quota"
                v-model.number="form.quota"
                type="number"
                min="1"
                class="field-input"
              />
            </div>

            <div class="form-field">
              <label class="field-label">报名截止时间（默认当日 24:00 截止）</label>
              <BossDatePicker v-model="form.deadline" />
            </div>

            <div class="form-field">
              <label class="field-label">绩点要求档位</label>
              <BossSelect
                v-model="form.gpa_req"
                placeholder="请选择"
                :options="gpaOptions"
              />
            </div>

            <div class="form-field">
              <label class="field-label">四六级要求档位</label>
              <BossSelect
                v-model="form.cet_req"
                placeholder="请选择"
                :options="cetOptions"
              />
            </div>

            <div class="form-field">
              <label class="field-label" for="proj-contact-email">
                联系方式（邮箱）<span class="req-star" aria-hidden="true">*</span>
              </label>
              <input
                id="proj-contact-email"
                v-model="form.contact_email"
                type="email"
                class="field-input"
                placeholder="如：zhangming@cs.edu.cn"
              />
            </div>

            <div class="form-field">
              <label class="field-label" for="proj-contact">项目联系方式（可选）</label>
              <input
                id="proj-contact"
                v-model="form.project_contact"
                type="text"
                class="field-input"
                placeholder="如：qq群号"
              />
            </div>

            <div class="form-field full-span">
              <label class="field-label" for="proj-desc">项目介绍</label>
              <textarea
                id="proj-desc"
                v-model="form.description"
                rows="4"
                class="field-textarea"
                placeholder="项目要做什么、技术栈要求、学生能收获什么"
              ></textarea>
            </div>

            <div class="form-field full-span">
              <div class="checkbox-row">
                <label class="boss-checkbox">
                  <input v-model="form.has_interview" type="checkbox" />
                  <span class="checkbox-box" aria-hidden="true"></span>
                  <span>该项目有面试环节</span>
                </label>

                <label class="boss-checkbox">
                  <input v-model="form.provides_workstation" type="checkbox" />
                  <span class="checkbox-box" aria-hidden="true"></span>
                  <span>该项目提供工位</span>
                </label>
              </div>
            </div>
          </div>

          <footer class="form-footer">
            <button type="submit" class="btn-primary submit-btn" :disabled="creating">
              {{ creating ? '发布中…' : '发布' }}
            </button>
            <button
              type="button"
              class="btn-ghost"
              :disabled="creating"
              @click="cancelForm"
            >
              取消
            </button>
          </footer>
        </form>
      </section>
    </Transition>

    <!-- Published Projects List -->
    <div v-if="myProjects.length === 0" class="boss-card empty-card">
      <div class="empty-icon">
        <NavIcon name="layers" :size="26" />
      </div>
      <h2>还没有发布项目</h2>
      <p>点击右上角“+ 发布项目”即可创建你的第一个科研或竞赛招募。</p>
    </div>

    <div v-else class="project-list">
      <article v-for="p in myProjects" :key="p.id" class="boss-card project-row-card">
        <div class="row-top">
          <router-link :to="`/recruiter/project/${p.id}`" class="row-title">
            {{ p.title }}
          </router-link>
          <span class="status-chip teal">{{ p.type }}</span>
          <span
            class="status-chip"
            :class="roomState(p) === '报名中' ? 'success' : 'neutral'"
          >
            {{ roomState(p) }}
          </span>
          <span
            v-if="p.backing_teacher_id === user?.id && p.recruiter_id !== user?.id"
            class="status-chip warning"
          >
            我背书
          </span>
        </div>

        <div class="row-meta">
          <span>投递人数：<strong>{{ p.application_count ?? 0 }}</strong></span>
          <span>已录取名额：<strong>{{ p.committed }}/{{ p.quota }}</strong></span>
          <span>绩点要求：<strong>{{ p.gpa_req || '不限' }}</strong></span>
          <span>四六级：<strong>{{ p.cet_req || '不限' }}</strong></span>
          <span>工位：<strong>{{ p.provides_workstation ? '提供' : '不提供' }}</strong></span>
          <span>截止：<strong>{{ p.deadline ? formatDateDeadline(p.deadline) : '-' }}</strong></span>
        </div>

        <div class="row-actions">
          <router-link :to="`/recruiter/project/${p.id}`" class="btn-primary btn-sm">
            查看投递学生
          </router-link>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.recruiter-home {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.header-action-card {
  padding: 20px 26px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.header-copy {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
}

.header-copy h1 {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  color: var(--text-primary);
}

.summary-pills {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.summary-pill {
  font-size: 12px;
  color: var(--text-secondary);
  background-color: #f4f6f8;
  padding: 3px 10px;
  border-radius: 999px;
}

.publish-toggle-btn {
  height: 38px;
  padding: 0 20px;
}

.publish-card {
  padding: 26px 32px 28px;
  border-radius: 14px;
}

.publish-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding-bottom: 16px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border-light);
}

.publish-card-head h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.publish-card-head p {
  margin: 5px 0 0;
  font-size: 13px;
  color: var(--text-muted);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 22px;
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
  margin-bottom: 7px;
}

.field-input {
  height: 44px;
  border-radius: 10px;
  border: 1px solid #e3e7ed;
}

.field-input:hover {
  border-color: #9ee3e2;
}

.field-textarea {
  width: 100%;
  min-height: 96px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid #e3e7ed;
  background-color: #ffffff;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-primary);
  resize: vertical;
  outline: none;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.field-textarea:hover {
  border-color: #9ee3e2;
}

.field-textarea:focus {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(0, 190, 189, 0.12);
}

.field-textarea::placeholder {
  color: #a6b0bc;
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
  user-select: none;
  width: fit-content;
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
  transition: border-color 0.15s ease, background-color 0.15s ease;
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

.form-footer {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  gap: 12px;
}

.submit-btn {
  padding: 0 28px;
  height: 40px;
}

.project-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.project-row-card {
  padding: 20px 26px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.project-row-card:hover {
  border-color: var(--brand-border);
  box-shadow: 0 6px 20px rgba(0, 190, 189, 0.1);
}

.row-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.row-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
  transition: color 0.15s ease;
}

.row-title:hover {
  color: var(--brand-dark);
}

.row-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.row-meta strong {
  color: var(--text-primary);
  font-weight: 600;
}

.row-actions {
  margin-top: 2px;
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

.form-slide-enter-active,
.form-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.form-slide-enter-from,
.form-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 720px) {
  .publish-card {
    padding: 22px 20px;
  }

  .publish-card-head {
    flex-direction: column;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
