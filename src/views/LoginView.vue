<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  DEMO_ACCOUNTS,
  getRoleHome,
  loginUser,
  quickSwitchAccount,
  showToast,
} from '../stores/appStore'
import BossSelect from '../components/BossSelect.vue'

const router = useRouter()

const roleOptions = [
  { key: 'student', label: '学生', demoName: '林晓', demoNumber: 'S9001' },
  { key: 'recruiter', label: '招募者', demoName: '张明', demoNumber: 'T9001' },
  { key: 'admin', label: '管理员', demoName: '教学办', demoNumber: 'A9001' },
]

const recruiterKindOptions = [
  { value: 'teacher', label: '教师', desc: '直接发布并管理项目' },
  { value: 'leader', label: '团队负责人', desc: '需要教师背书' },
]

const form = reactive({
  role: 'student',
  recruiterKind: 'teacher',
  name: '',
  number: '',
})

const errorMsg = ref('')
const busy = ref(false)

const currentRoleDemo = computed(() => {
  if (form.role === 'recruiter' && form.recruiterKind === 'leader') {
    return { name: '陈思', number: 'L9001' }
  }
  const found = roleOptions.find((r) => r.key === form.role)
  return { name: found.demoName, number: found.demoNumber }
})

const otherDemoAccounts = computed(() => {
  return DEMO_ACCOUNTS.filter((acc) => acc.role !== form.role)
})

function selectRole(roleKey) {
  if (form.role === roleKey) return
  form.role = roleKey
  form.name = ''
  form.number = ''
  form.recruiterKind = 'teacher'
  errorMsg.value = ''
}

function submitLogin(useDemo = false) {
  if (busy.value) return
  const name = useDemo ? currentRoleDemo.value.name : form.name.trim()
  const number = useDemo ? currentRoleDemo.value.number : form.number.trim()

  if (!name || !number) {
    errorMsg.value = `请填写姓名和${form.role === 'student' ? '学号' : '工号'}。`
    return
  }

  busy.value = true
  errorMsg.value = ''
  setTimeout(() => {
    const user = loginUser({
      role: form.role,
      name,
      number,
      recruiterKind: form.role === 'recruiter' ? form.recruiterKind : undefined,
    })
    busy.value = false
    showToast(`欢迎回来，${user.name}`, 'success')
    router.replace(getRoleHome(user.role))
  }, 180)
}

function jumpWithDemo(accountKey) {
  const user = quickSwitchAccount(accountKey)
  if (user) {
    router.replace(getRoleHome(user.role))
  }
}
</script>

<template>
  <div class="login-backdrop">
    <!-- Subtle top-right campus support info matching BOSS login header -->
    <div class="top-support">
      <svg viewBox="0 0 18 18" width="15" height="15" fill="none" aria-hidden="true">
        <path
          d="M3.5 4.5C3.5 3.95 3.95 3.5 4.5 3.5H13.5C14.05 3.5 14.5 3.95 14.5 4.5V13.5C14.5 14.05 14.05 14.5 13.5 14.5H4.5C3.95 14.5 3.5 14.05 3.5 13.5V4.5Z"
          stroke="currentColor"
          stroke-width="1.3"
        />
        <path d="M6 7.5H12M6 10.5H10" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
      </svg>
      <span>计算机学院教务支持 · 学生—导师互选平台</span>
    </div>

    <!-- Subtle bottom skyline silhouette -->
    <svg
      class="skyline-svg"
      viewBox="0 0 1440 200"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 200V145H46V102H88V145H122V74H178V145H210V116H268V145H320V88H352V64H372V88H402V145H465V120H520V145H960V110H1024V145H1075V82H1135V145H1180V55H1212V35H1222V55H1254V145H1300V96H1364V145H1440V200H0Z"
        fill="rgba(255, 255, 255, 0.08)"
      />
      <circle cx="240" cy="64" r="24" fill="rgba(255, 255, 255, 0.06)" />
      <circle cx="1100" cy="48" r="18" fill="rgba(255, 255, 255, 0.06)" />
    </svg>

    <!-- Main Centered Login Card -->
    <div class="login-card">
      <main class="card-right">
        <div class="right-top-badge">
          <span class="badge-tag">本地演示预览</span>
        </div>

        <form class="login-form" @submit.prevent="submitLogin(false)" :aria-busy="busy">
          <h1 class="form-title">登录互选平台</h1>
          <p class="form-subtitle">选择身份，使用姓名与学号或工号进入对应工作台</p>

          <!-- BOSS-style 3-way Role Switcher -->
          <div class="role-tabs" role="group" aria-label="登录身份">
            <button
              v-for="opt in roleOptions"
              :key="opt.key"
              type="button"
              class="role-tab"
              :class="{ active: form.role === opt.key }"
              :aria-pressed="form.role === opt.key"
              :disabled="busy"
              @click="selectRole(opt.key)"
            >
              {{ opt.label }}
            </button>
          </div>

          <!-- Custom BOSS-styled Dropdown for Recruiter Kind -->
          <div v-if="form.role === 'recruiter'" class="recruiter-select-wrap">
            <BossSelect
              v-model="form.recruiterKind"
              prefix="招募身份"
              :options="recruiterKindOptions"
              :disabled="busy"
            />
          </div>

          <!-- Name Input -->
          <div class="boss-input-row">
            <label class="input-prefix" for="login-name">姓名</label>
            <span class="prefix-divider" aria-hidden="true"></span>
            <input
              id="login-name"
              v-model="form.name"
              type="text"
              maxlength="128"
              autocomplete="name"
              placeholder="请输入姓名"
              class="inline-input"
            />
          </div>

          <!-- Student / Staff Number Input -->
          <div class="boss-input-row">
            <label class="input-prefix" for="login-number">
              {{ form.role === 'student' ? '学号' : '工号' }}
            </label>
            <span class="prefix-divider" aria-hidden="true"></span>
            <input
              id="login-number"
              v-model="form.number"
              type="text"
              maxlength="64"
              autocomplete="username"
              :placeholder="form.role === 'student' ? '请输入学号' : '请输入工号'"
              class="inline-input"
            />
          </div>

          <p v-if="errorMsg" class="login-error" role="alert">{{ errorMsg }}</p>

          <button type="submit" class="submit-btn" :disabled="busy">
            {{ busy ? '正在进入…' : '进入工作台' }}
          </button>

          <!-- Compact Demo Quick Access Row -->
          <div class="demo-row">
            <button
              type="button"
              class="demo-pill primary"
              :disabled="busy"
              @click="submitLogin(true)"
            >
              <span class="demo-dot green"></span>
              <span>使用演示账号（{{ currentRoleDemo.name }} · {{ currentRoleDemo.number }}）</span>
            </button>

            <div class="other-demos">
              <span class="other-label">或直达：</span>
              <button
                v-for="acc in otherDemoAccounts"
                :key="acc.key"
                type="button"
                class="demo-link"
                @click="jumpWithDemo(acc.key)"
              >
                {{ acc.shortLabel }}
              </button>
            </div>
          </div>

          <p class="bottom-footnote">
            计算机学院 · 学生—导师/团队 互选平台 · 纯前端重构阶段，暂未连接后端
          </p>
        </form>
      </main>
    </div>
  </div>
</template>

<style scoped>
.login-backdrop {
  position: relative;
  min-height: 100vh;
  background: linear-gradient(135deg, #00c4c2 0%, #00b3b6 52%, #00a7b0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px 16px;
  overflow: hidden;
}

.top-support {
  position: absolute;
  top: 22px;
  right: 32px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 13px;
  z-index: 2;
}

.skyline-svg {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 180px;
  pointer-events: none;
}

.login-card {
  position: relative;
  z-index: 5;
  width: 468px;
  max-width: 100%;
  min-height: auto;
  background-color: #ffffff;
  border-radius: 20px;
  box-shadow: 0 22px 60px rgba(0, 82, 86, 0.22);
}

.card-right {
  width: 100%;
  padding: 24px 40px 32px;
  display: flex;
  flex-direction: column;
}

.right-top-badge {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 10px;
}

.badge-tag {
  font-size: 11px;
  font-weight: 500;
  color: var(--brand-dark);
  background-color: var(--brand-soft);
  border: 1px solid #ccf0ef;
  padding: 3px 10px;
  border-radius: 6px;
}

.login-form {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.form-title {
  margin: 0;
  text-align: center;
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
}

.form-subtitle {
  margin: 6px 0 20px;
  text-align: center;
  font-size: 12px;
  color: var(--text-muted);
}

.role-tabs {
  background-color: #f4f6f8;
  border-radius: 10px;
  padding: 4px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  margin-bottom: 14px;
}

.role-tab {
  height: 36px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.role-tab:hover:not(.active) {
  color: var(--text-primary);
}

.role-tab.active {
  background-color: #ffffff;
  color: var(--brand-dark);
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}

.recruiter-select-wrap {
  margin-bottom: 12px;
}

.boss-input-row {
  height: 44px;
  border: 1px solid #e3e7ed;
  border-radius: 10px;
  display: flex;
  align-items: center;
  padding: 0 14px;
  margin-bottom: 12px;
  background-color: #ffffff;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.boss-input-row:focus-within {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(0, 190, 189, 0.12);
}

.input-prefix {
  width: 58px;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.prefix-divider {
  width: 1px;
  height: 16px;
  background-color: #e5e7eb;
  margin-right: 12px;
  flex-shrink: 0;
}

.inline-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: var(--text-primary);
}

.inline-input::placeholder {
  color: #b0b7c3;
}

.login-error {
  margin: 0 0 10px;
  font-size: 12px;
  color: var(--danger);
}

.submit-btn {
  margin-top: 6px;
  height: 44px;
  width: 100%;
  border-radius: 10px;
  background: linear-gradient(90deg, #00c4c2 0%, #00b0b2 100%);
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;
  box-shadow: 0 6px 16px rgba(0, 190, 189, 0.25);
  transition: opacity 0.18s ease, transform 0.15s ease;
}

.submit-btn:hover:not(:disabled) {
  opacity: 0.94;
  transform: translateY(-1px);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.demo-row {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.demo-pill {
  padding: 6px 14px;
  border-radius: 999px;
  background-color: #f4fbfb;
  border: 1px solid #d5f0ef;
  color: var(--brand-dark);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.demo-pill:hover {
  background-color: #e6f8f8;
  border-color: var(--brand);
}

.demo-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #10b981;
}

.other-demos {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  font-size: 12px;
}

.other-label {
  color: var(--text-muted);
}

.demo-link {
  color: var(--brand-dark);
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
  transition: background-color 0.15s ease;
}

.demo-link:hover {
  background-color: var(--brand-soft);
}

.bottom-footnote {
  margin: 18px 0 0;
  text-align: center;
  font-size: 11px;
  color: #a0aab4;
}

@media (max-width: 600px) {
  .top-support {
    display: none;
  }

  .card-right {
    padding: 20px 22px 28px;
  }
}
</style>
