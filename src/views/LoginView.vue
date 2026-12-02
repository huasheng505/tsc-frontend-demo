<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  getRoleHome,
  loginUnifiedUser,
  quickSwitchAccount,
  showToast,
} from '../stores/appStore'

const router = useRouter()

const portalOptions = [
  { key: 'user', label: '用户端' },
  { key: 'admin', label: '管理员' },
]

const form = reactive({
  portal: 'user', // 'user' | 'admin'
  authCode: '',
  password: '',
})

const errorMsg = ref('')
const busy = ref(false)

function selectPortal(portalKey) {
  if (form.portal === portalKey) return
  form.portal = portalKey
  form.authCode = ''
  form.password = ''
  errorMsg.value = ''
}

function submitLogin() {
  if (busy.value) return
  const code = form.authCode.trim()
  const pwd = form.password.trim()
  if (!code || !pwd) {
    errorMsg.value =
      form.portal === 'admin'
        ? '请输入管理员账号与密码。'
        : '请输入统一认证码与密码。'
    return
  }

  busy.value = true
  errorMsg.value = ''
  setTimeout(() => {
    const result = loginUnifiedUser({
      authCode: code,
      password: pwd,
      isAdmin: form.portal === 'admin',
    })
    busy.value = false
    if (result.error || !result.user) {
      errorMsg.value = result.error || '登录失败，请检查认证信息。'
      return
    }
    const roleLabel =
      result.user.role === 'teacher'
        ? '教师端'
        : result.user.role === 'admin'
          ? '管理端'
          : '学生端'
    showToast(`欢迎回来，${result.user.name}（已自动路由至${roleLabel}）`, 'success')
    router.replace(getRoleHome(result.user.role))
  }, 160)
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
        <form class="login-form" :aria-busy="busy" @submit.prevent="submitLogin">
          <h1 class="form-title">登录互选平台</h1>

          <!-- 2-way Portal Switcher: 用户端 | 管理员 -->
          <div class="role-tabs" role="group" aria-label="登录入口">
            <button
              v-for="opt in portalOptions"
              :key="opt.key"
              type="button"
              class="role-tab"
              :class="{ active: form.portal === opt.key }"
              :aria-pressed="form.portal === opt.key"
              :disabled="busy"
              @click="selectPortal(opt.key)"
            >
              {{ opt.label }}
            </button>
          </div>

          <!-- Unified Auth Code -->
          <div class="boss-input-row">
            <label class="input-prefix" for="login-auth-code">
              {{ form.portal === 'admin' ? '管理账号' : '统一认证码' }}
            </label>
            <span class="prefix-divider" aria-hidden="true"></span>
            <input
              id="login-auth-code"
              v-model="form.authCode"
              type="text"
              maxlength="64"
              autocomplete="username"
              :placeholder="
                form.portal === 'admin'
                  ? '请输入管理员账号（如 A9001）'
                  : '请输入学号 / 工号（如 S9001 或 T9001）'
              "
              class="inline-input"
            />
          </div>

          <!-- Password -->
          <div class="boss-input-row">
            <label class="input-prefix" for="login-password">登录密码</label>
            <span class="prefix-divider" aria-hidden="true"></span>
            <input
              id="login-password"
              v-model="form.password"
              type="password"
              maxlength="64"
              autocomplete="current-password"
              placeholder="请输入登录密码"
              class="inline-input"
            />
          </div>

          <p v-if="errorMsg" class="login-error" role="alert">{{ errorMsg }}</p>

          <button type="submit" class="submit-btn" :disabled="busy">
            {{ busy ? '正在认证并进入…' : '统一认证登录' }}
          </button>

          <!-- Demo Quick Access Row -->
          <div class="demo-row">
            <template v-if="form.portal === 'user'">
              <div class="demo-pair">
                <button
                  type="button"
                  class="demo-pill primary"
                  :disabled="busy"
                  @click="jumpWithDemo('student')"
                >
                  <span class="demo-dot green"></span>
                  <span>学生演示 · 林晓（S9001）</span>
                </button>
                <button
                  type="button"
                  class="demo-pill primary"
                  :disabled="busy"
                  @click="jumpWithDemo('teacher')"
                >
                  <span class="demo-dot teal"></span>
                  <span>教师演示 · 张明（T9001）</span>
                </button>
              </div>
            </template>

            <template v-else>
              <button
                type="button"
                class="demo-pill primary"
                :disabled="busy"
                @click="jumpWithDemo('admin')"
              >
                <span class="demo-dot green"></span>
                <span>管理员演示 · 教学办（A9001）</span>
              </button>
            </template>
          </div>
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
  width: 472px;
  max-width: 100%;
  background-color: #ffffff;
  border-radius: 20px;
  box-shadow: 0 22px 60px rgba(0, 82, 86, 0.22);
}

.card-right {
  width: 100%;
  padding: 30px 38px 32px;
  display: flex;
  flex-direction: column;
}

.login-form {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.form-title {
  margin: 0 0 20px;
  text-align: center;
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
}

.role-tabs {
  background-color: #f4f6f8;
  border-radius: 10px;
  padding: 4px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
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
  width: 72px;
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
  margin-top: 4px;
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

.demo-pair {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.demo-pill {
  padding: 6px 13px;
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
}

.demo-dot.green {
  background-color: #10b981;
}

.demo-dot.teal {
  background-color: #00bebd;
}

@media (max-width: 600px) {
  .card-right {
    padding: 24px 22px 28px;
  }

  .inline-input {
    font-size: 16px;
  }
}
</style>
