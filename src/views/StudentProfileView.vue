<script setup>
import { computed, reactive, ref } from 'vue'
import { appStore, getGradeOptions, saveStudentProfile, showToast } from '../stores/appStore'
import BossSelect from '../components/BossSelect.vue'

function splitTags(value) {
  return String(value || '')
    .split(/[,，、;；\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function createInitialForm() {
  const p = appStore.studentProfile
  return {
    major: p.major || '',
    grade: p.grade || '',
    skills: (p.skills || []).join(', '),
    interests: (p.interests || []).join(', '),
    gpa_rank: p.gpa_rank || '',
    cet_level: p.cet_level || '',
    email: p.email || '',
    join_reason: p.join_reason || '',
    expected_gain: p.expected_gain || '',
  }
}

const form = reactive(createInitialForm())
const busy = ref(false)

const gradeOptions = computed(() => getGradeOptions())

const gpaOptions = computed(() =>
  appStore.constants.GPA_LEVELS.map((g) => ({ value: g, label: g })),
)

const cetOptions = computed(() =>
  appStore.constants.CET_LEVELS.map((c) => ({ value: c, label: c })),
)

const parsedSkills = computed(() => splitTags(form.skills))
const parsedInterests = computed(() => splitTags(form.interests))

const missingCoreCount = computed(() => {
  return ['major', 'grade', 'gpa_rank', 'cet_level'].filter(
    (key) => !String(form[key] || '').trim(),
  ).length
})

function handleSave() {
  if (busy.value) return
  busy.value = true
  setTimeout(() => {
    saveStudentProfile({
      major: form.major,
      grade: form.grade,
      skills: parsedSkills.value,
      interests: parsedInterests.value,
      gpa_rank: form.gpa_rank,
      cet_level: form.cet_level,
      email: form.email,
      join_reason: form.join_reason,
      expected_gain: form.expected_gain,
    })
    busy.value = false
  }, 160)
}

function handleReset() {
  Object.assign(form, createInitialForm())
  showToast('已恢复为上次保存的简历内容')
}
</script>

<template>
  <section class="profile-page">
    <div class="boss-card profile-card">
      <header class="profile-card-head">
        <div>
          <h1>完善我的简历</h1>
          <p class="head-sub">
            导师与团队将在筛选候选人时查看以下资料，核心字段请尽量填写完整。
          </p>
        </div>

        <span
          class="status-chip"
          :class="missingCoreCount === 0 ? 'success' : 'warning'"
        >
          {{
            missingCoreCount === 0
              ? '核心资料 4/4 已齐全'
              : `核心资料还差 ${missingCoreCount} 项`
          }}
        </span>
      </header>

      <form class="profile-form" @submit.prevent="handleSave">
        <div class="form-grid">
          <!-- Row 1: Major & Grade -->
          <div class="form-field">
            <label class="field-label" for="resume-major">专业</label>
            <input
              id="resume-major"
              v-model="form.major"
              type="text"
              class="field-input"
              placeholder="如：计算机科学与技术"
            />
          </div>

          <div class="form-field">
            <label class="field-label">年级</label>
            <BossSelect
              v-model="form.grade"
              placeholder="请选择年级"
              :options="gradeOptions"
            />
          </div>

          <!-- Row 2: Skills & Interests -->
          <div class="form-field">
            <label class="field-label" for="resume-skills">技能标签（逗号分隔）</label>
            <input
              id="resume-skills"
              v-model="form.skills"
              type="text"
              class="field-input"
              placeholder="如：Python, 机器学习, Vue3"
            />
            <div v-if="parsedSkills.length" class="tag-preview-row">
              <span v-for="skill in parsedSkills" :key="skill" class="preview-tag teal">
                {{ skill }}
              </span>
            </div>
          </div>

          <div class="form-field">
            <label class="field-label" for="resume-interests">兴趣方向（逗号分隔）</label>
            <input
              id="resume-interests"
              v-model="form.interests"
              type="text"
              class="field-input"
              placeholder="如：深度学习, 计算机视觉"
            />
            <div v-if="parsedInterests.length" class="tag-preview-row">
              <span
                v-for="interest in parsedInterests"
                :key="interest"
                class="preview-tag gray"
              >
                {{ interest }}
              </span>
            </div>
          </div>

          <!-- Row 3: GPA & CET -->
          <div class="form-field">
            <label class="field-label">绩点排名档位</label>
            <BossSelect
              v-model="form.gpa_rank"
              placeholder="请选择"
              :options="gpaOptions"
            />
          </div>

          <div class="form-field">
            <label class="field-label">四六级档位</label>
            <BossSelect
              v-model="form.cet_level"
              placeholder="请选择"
              :options="cetOptions"
            />
          </div>

          <!-- Row 4: Email & Join Reason -->
          <div class="form-field">
            <label class="field-label" for="resume-email">邮箱（通知兜底，可选）</label>
            <input
              id="resume-email"
              v-model="form.email"
              type="email"
              class="field-input"
              placeholder="如：name@example.com"
            />
          </div>

          <div class="form-field">
            <label class="field-label" for="resume-join-reason">加入原因</label>
            <textarea
              id="resume-join-reason"
              v-model="form.join_reason"
              rows="3"
              class="field-textarea"
              placeholder="例如：对深度学习与计算机视觉有浓厚兴趣，已完成 PyTorch 与算法课程实验，希望加入课题组参与真实科研项目。"
            ></textarea>
          </div>

          <!-- Row 5: Expected Gain -->
          <div class="form-field">
            <label class="field-label" for="resume-expected-gain">期待收获</label>
            <textarea
              id="resume-expected-gain"
              v-model="form.expected_gain"
              rows="3"
              class="field-textarea"
              placeholder="例如：希望系统掌握论文复现与工程落地能力，积累科研/竞赛项目经验，提升团队协作与代码规范水平。"
            ></textarea>
          </div>
        </div>

        <footer class="form-footer">
          <button type="submit" class="btn-primary save-btn" :disabled="busy">
            {{ busy ? '保存中…' : '保存简历' }}
          </button>
          <button
            type="button"
            class="btn-ghost"
            :disabled="busy"
            @click="handleReset"
          >
            重置修改
          </button>
        </footer>
      </form>
    </div>
  </section>
</template>

<style scoped>
.profile-page {
  max-width: 820px;
  margin: 0 auto;
}

.profile-card {
  padding: 28px 34px 30px;
  border-radius: 14px;
}

.profile-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  margin-bottom: 22px;
  border-bottom: 1px solid var(--border-light);
}

.profile-card-head h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.head-sub {
  margin: 6px 0 0;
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
  min-height: 88px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid #e3e7ed;
  background-color: #ffffff;
  font-size: 13.5px;
  line-height: 1.6;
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

.tag-preview-row {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.preview-tag {
  font-size: 11.5px;
  padding: 2px 9px;
  border-radius: 6px;
  line-height: 1.5;
}

.preview-tag.teal {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  font-weight: 500;
}

.preview-tag.gray {
  background-color: #f3f4f6;
  color: #4b5563;
}

.form-footer {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  gap: 12px;
}

.save-btn {
  padding: 0 26px;
  height: 40px;
}

@media (max-width: 720px) {
  .profile-card {
    padding: 22px 20px 24px;
  }

  .profile-card-head {
    flex-direction: column;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
