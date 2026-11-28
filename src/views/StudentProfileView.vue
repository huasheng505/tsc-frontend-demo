<script setup>
import { computed, reactive, ref } from 'vue'
import { appStore, getGradeOptions, saveStudentProfile, showToast } from '../stores/appStore'
import BossSelect from '../components/BossSelect.vue'
import BossTagSelect from '../components/BossTagSelect.vue'

function createInitialForm() {
  const p = appStore.studentProfile
  return {
    major: p.major || '',
    grade: p.grade || '',
    skills: Array.isArray(p.skills) ? [...p.skills] : [],
    interests: Array.isArray(p.interests) ? [...p.interests] : [],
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

const skillPresets = computed(() => appStore.constants.SKILL_PRESETS || [])
const directionPresets = computed(() => appStore.constants.DIRECTION_PRESETS || [])

const missingCoreCount = computed(() => {
  return ['major', 'grade', 'gpa_rank', 'cet_level'].filter(
    (key) => !String(form[key] || '').trim(),
  ).length
})

function handleSave() {
  if (busy.value) return
  const requiredFields = [
    { key: 'major', label: '专业' },
    { key: 'grade', label: '年级' },
    { key: 'gpa_rank', label: '绩点排名档位' },
    { key: 'cet_level', label: '四六级档位' },
  ]
  const missing = requiredFields
    .filter((f) => !String(form[f.key] || '').trim())
    .map((f) => f.label)
  if (missing.length > 0) {
    showToast(`请先填写必填项：${missing.join('、')}`, 'error')
    return
  }

  busy.value = true
  setTimeout(() => {
    saveStudentProfile({
      major: form.major,
      grade: form.grade,
      skills: form.skills,
      interests: form.interests,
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
            带 <span class="req-star" aria-hidden="true">*</span> 为必填项，用于项目投递资格校验与导师初筛。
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
            <label class="field-label" for="resume-major">
              专业<span class="req-star" aria-hidden="true">*</span>
            </label>
            <input
              id="resume-major"
              v-model="form.major"
              type="text"
              class="field-input"
              placeholder="如：计算机科学与技术"
            />
          </div>

          <div class="form-field">
            <label class="field-label">
              年级<span class="req-star" aria-hidden="true">*</span>
            </label>
            <BossSelect
              v-model="form.grade"
              placeholder="请选择年级"
              :options="gradeOptions"
            />
          </div>

          <!-- Row 2: Skills & Interests -->
          <div class="form-field">
            <label class="field-label">技能标签</label>
            <BossTagSelect
              v-model="form.skills"
              :presets="skillPresets"
              chip-tone="teal"
              placeholder="选择常见技能或手动输入后回车"
            />
          </div>

          <div class="form-field">
            <label class="field-label">兴趣方向</label>
            <BossTagSelect
              v-model="form.interests"
              :presets="directionPresets"
              chip-tone="gray"
              placeholder="选择研究/竞赛方向或手动输入后回车"
            />
          </div>

          <!-- Row 3: GPA & CET -->
          <div class="form-field">
            <label class="field-label">
              绩点排名档位<span class="req-star" aria-hidden="true">*</span>
            </label>
            <BossSelect
              v-model="form.gpa_rank"
              placeholder="请选择"
              :options="gpaOptions"
            />
          </div>

          <div class="form-field">
            <label class="field-label">
              四六级档位<span class="req-star" aria-hidden="true">*</span>
            </label>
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
