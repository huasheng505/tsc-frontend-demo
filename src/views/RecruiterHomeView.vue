<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  appStore,
  createProject,
  getGradeOptions,
  showToast,
} from '../stores/appStore'
import BossSelect from '../components/BossSelect.vue'
import BossMultiSelect from '../components/BossMultiSelect.vue'
import BossDatePicker from '../components/BossDatePicker.vue'
import BossTagSelect from '../components/BossTagSelect.vue'

const router = useRouter()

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
    firstOwnerNumber: '',
  }
}

const creating = ref(false)
const form = reactive(defaultForm())

const user = computed(() => appStore.user)
const isTeacher = computed(() => user.value?.role === 'teacher')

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
      router.push('/managed')
    }
  }, 150)
}

function handleReset() {
  Object.assign(form, defaultForm())
  showToast('已重置表单内容')
}
</script>

<template>
  <section class="publish-page">
    <section class="boss-card publish-card">
      <header class="publish-card-head">
        <div>
          <h1>发布招募项目</h1>
          <p>
            带 <span class="req-star" aria-hidden="true">*</span> 为必填项。发布后将自动进入您的「负责的项目」，可随时管理候选人与补录。
          </p>
        </div>
        <span class="status-chip" :class="isTeacher ? 'success' : 'teal'">
          {{ isTeacher ? '教师发布 · 第一责任人（官方项目）' : '学生发布 · 第二责任人' }}
        </span>
      </header>

      <div v-if="!isTeacher" class="owner-hint-banner">
        <strong>责任人制度说明：</strong>
        <span>
          老师担任<strong>第一责任人</strong>的项目被学校认定为「官方项目」；学生可先发布为非官方项目，并在招募截止前于「负责的项目」随时补绑指导老师工号升级为官方项目。第一责任人与第二责任人拥有同等的最高管理权限。
        </span>
      </div>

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

          <div v-if="!isTeacher" class="form-field full-span">
            <label class="field-label" for="proj-first-owner">
              第一责任人（指导教师工号，选填）
            </label>
            <input
              id="proj-first-owner"
              v-model="form.firstOwnerNumber"
              type="text"
              class="field-input"
              placeholder="如：T9001（填写教师工号即视为官方项目；暂不填写也可先发布为非官方项目，截止前可随时补充）"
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
            <label class="field-label">报名截止时间（默认当日 24:00 截止，届满自动进入 5 日补录）</label>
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
            {{ creating ? '发布中…' : '发布项目并进入管理' }}
          </button>
          <button
            type="button"
            class="btn-ghost"
            :disabled="creating"
            @click="handleReset"
          >
            重置表单
          </button>
          <router-link to="/managed" class="btn-secondary">
            查看负责的项目
          </router-link>
        </footer>
      </form>
    </section>
  </section>
</template>

<style scoped>
.publish-page {
  max-width: 860px;
  margin: 0 auto;
}

.publish-card {
  padding: 28px 34px 30px;
  border-radius: 14px;
}

.publish-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding-bottom: 16px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--border-light);
}

.publish-card-head h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.publish-card-head p {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--text-muted);
}

.owner-hint-banner {
  margin-bottom: 20px;
  padding: 12px 15px;
  border-radius: 10px;
  background-color: #eefafa;
  border: 1px solid #cceeee;
  color: #0b6e6f;
  font-size: 12.8px;
  line-height: 1.6;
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
  min-height: 102px;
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
  flex-wrap: wrap;
  gap: 12px;
}

.submit-btn {
  padding: 0 26px;
  height: 40px;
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

  .field-textarea {
    font-size: 16px;
  }
}
</style>
