<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { appStore, verifyStudentProfile } from '../../stores/appStore'
import BossSelect from '../../components/BossSelect.vue'
import NavIcon from '../../components/NavIcon.vue'

const keyword = ref('')
const gradeFilter = ref('')
const inspectedStudent = ref(null)

const gradeOptions = computed(() => {
  const unique = Array.from(
    new Set(appStore.adminStudents.map((s) => s.grade).filter(Boolean)),
  )
    .sort()
    .reverse()
  return [
    { value: '', label: '全部年级' },
    ...unique.map((g) => ({ value: g, label: g })),
  ]
})

const filteredStudents = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return appStore.adminStudents.filter((s) => {
    if (gradeFilter.value && s.grade !== gradeFilter.value) {
      return false
    }
    if (kw) {
      const hay = `${s.name} ${s.number} ${s.major || ''}`.toLowerCase()
      if (!hay.includes(kw)) return false
    }
    return true
  })
})

function handleVerify(student) {
  const result = verifyStudentProfile(student.id, '绩点抽查核验')
  if (result) {
    inspectedStudent.value = result
  }
}

function handleEsc(e) {
  if (e.key === 'Escape' && inspectedStudent.value) {
    inspectedStudent.value = null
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
  <section class="admin-verify-page">
    <header class="page-header">
      <div>
        <h1>学生核验</h1>
        <p>抽查核验学生绩点档位、四六级水平与简历陈述；每次查看均自动写入审计留痕。</p>
      </div>
    </header>

    <!-- Search & Filter Toolbar -->
    <div class="boss-card toolbar-card">
      <div class="search-wrap">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="6" stroke="#9ca3af" stroke-width="1.6" />
          <path d="M13.5 13.5L17 17" stroke="#9ca3af" stroke-width="1.6" stroke-linecap="round" />
        </svg>
        <input
          v-model="keyword"
          type="text"
          class="toolbar-input"
          placeholder="按姓名 / 学号 / 专业搜索学生"
        />
      </div>

      <BossSelect
        v-model="gradeFilter"
        variant="pill"
        placeholder="全部年级"
        :options="gradeOptions"
      />

      <span class="total-note">共 {{ filteredStudents.length }} 名学生</span>
    </div>

    <!-- Students Table -->
    <div class="boss-card table-card">
      <div class="table-scroll">
        <table class="boss-table">
          <thead>
            <tr>
              <th>姓名</th>
              <th>学号</th>
              <th>专业</th>
              <th>年级</th>
              <th>绩点档位</th>
              <th>四六级</th>
              <th>核验状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredStudents.length === 0">
              <td colspan="8" class="empty-cell">暂无匹配的学生记录</td>
            </tr>
            <tr v-for="s in filteredStudents" :key="s.id">
              <td><strong>{{ s.name }}</strong></td>
              <td><span class="mono-text">{{ s.number }}</span></td>
              <td>{{ s.major || '-' }}</td>
              <td>{{ s.grade || '-' }}</td>
              <td>
                <span class="status-chip success">{{ s.gpa_rank || '未填' }}</span>
              </td>
              <td>{{ s.cet_level || '未填' }}</td>
              <td>
                <span
                  class="status-chip"
                  :class="s.verified_count > 0 ? 'teal' : 'neutral'"
                >
                  {{ s.verified_count > 0 ? `已抽查 ${s.verified_count} 次` : '未抽查' }}
                </span>
              </td>
              <td>
                <button
                  type="button"
                  class="btn-primary btn-sm"
                  @click="handleVerify(s)"
                >
                  核验查看
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-footnote">
        每次点击「核验查看」都会自动在「审计记录」生成一条敏感读取留痕（操作者、对象、事由与时间）。
      </div>
    </div>

    <!-- Inspected Student Modal -->
    <Transition name="dialog-fade">
      <div
        v-if="inspectedStudent"
        class="modal-backdrop"
        @click.self="inspectedStudent = null"
      >
        <div class="modal-panel">
          <header class="modal-head">
            <div class="student-head-left">
              <span class="stu-avatar">{{ inspectedStudent.name.slice(0, 1) }}</span>
              <div>
                <h2>学生画像核验 · {{ inspectedStudent.name }}</h2>
                <p>学号：{{ inspectedStudent.number }} · {{ inspectedStudent.email || '未绑定邮箱' }}</p>
              </div>
            </div>
            <button type="button" class="close-btn" @click="inspectedStudent = null">
              <NavIcon name="close" :size="18" />
            </button>
          </header>

          <div class="modal-body">
            <div class="spec-grid">
              <div><span>专业</span><strong>{{ inspectedStudent.major || '-' }}</strong></div>
              <div><span>年级</span><strong>{{ inspectedStudent.grade || '-' }}</strong></div>
              <div><span>绩点档位</span><strong class="gpa-val">{{ inspectedStudent.gpa_rank || '未填' }}</strong></div>
              <div><span>四六级</span><strong>{{ inspectedStudent.cet_level || '未填' }}</strong></div>
            </div>

            <div class="tags-row">
              <span v-for="sk in inspectedStudent.skills" :key="`s-${sk}`" class="tag-pill skill">
                技能 · {{ sk }}
              </span>
              <span v-for="it in inspectedStudent.interests" :key="`i-${it}`" class="tag-pill">
                兴趣 · {{ it }}
              </span>
            </div>

            <div class="statement-box">
              <p><strong>加入原因：</strong>{{ inspectedStudent.join_reason || '未填写' }}</p>
              <p><strong>期待收获：</strong>{{ inspectedStudent.expected_gain || '未填写' }}</p>
            </div>

            <div class="audit-confirm-note">
              <NavIcon name="shield" :size="15" />
              <span>本次核验已写入审计日志（第 {{ inspectedStudent.verified_count }} 次抽查留痕）。</span>
            </div>
          </div>

          <footer class="modal-actions">
            <button type="button" class="btn-primary" @click="inspectedStudent = null">
              完成核验
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.toolbar-card {
  padding: 14px 18px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.search-wrap {
  flex: 1;
  min-width: 220px;
  max-width: 360px;
  height: 36px;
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
  font-size: 13.5px;
  color: var(--text-primary);
}

.total-note {
  margin-left: auto;
  font-size: 13px;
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
  font-size: 13.5px;
  text-align: left;
}

.boss-table th {
  padding: 13px 16px;
  background-color: #f8fafb;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 12.5px;
  border-bottom: 1px solid var(--border-light);
  white-space: nowrap;
}

.boss-table td {
  padding: 13px 16px;
  border-bottom: 1px solid var(--border-light);
  color: var(--text-primary);
  vertical-align: middle;
}

.boss-table tbody tr:hover {
  background-color: #fafdfd;
}

.mono-text {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.empty-cell {
  text-align: center;
  padding: 40px 16px !important;
  color: var(--text-muted) !important;
}

.table-footnote {
  padding: 12px 16px;
  font-size: 12px;
  color: var(--text-muted);
  background-color: #fafbfc;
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
  max-width: 540px;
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

.student-head-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.stu-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #00bebd, #009293);
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.modal-head h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
}

.modal-head p {
  margin: 4px 0 0;
  font-size: 12.5px;
  color: var(--text-muted);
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
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.spec-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  background-color: #f8fafb;
}

.spec-grid span {
  display: block;
  font-size: 11.5px;
  color: var(--text-muted);
}

.spec-grid strong {
  display: block;
  margin-top: 2px;
  font-size: 13.5px;
  color: var(--text-primary);
}

.gpa-val {
  color: #059669 !important;
}

.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-pill {
  font-size: 12px;
  padding: 3px 9px;
  border-radius: 6px;
  background-color: #f3f4f6;
  color: var(--text-secondary);
}

.tag-pill.skill {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.statement-box {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--border-light);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.statement-box p {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: #4b5563;
}

.audit-confirm-note {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--brand-dark);
  background-color: #eefafa;
  padding: 8px 12px;
  border-radius: 8px;
}

.modal-actions {
  padding: 12px 22px 18px;
  display: flex;
  justify-content: flex-end;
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
