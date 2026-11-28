<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  appStore,
  closeSupplementWindow,
  formatDateDeadline,
  formatDateTime,
  getProjectSupplementPool,
  openSupplementWindow,
  roomState,
} from '../../stores/appStore'
import BossSelect from '../../components/BossSelect.vue'
import NavIcon from '../../components/NavIcon.vue'

const durationWorkdays = ref(5)
const selectedProjectId = ref(null)
const closeModal = reactive({
  show: false,
  reason: '',
  error: '',
})

const win = computed(() => appStore.supplementWindow)
const unfilledProjects = computed(() =>
  appStore.projects.filter(
    (p) => roomState(p) === '报名中' && Number(p.committed) < Number(p.quota),
  ),
)

watch(
  unfilledProjects,
  (list) => {
    if (list.length === 0) {
      selectedProjectId.value = null
      return
    }
    if (!list.some((p) => p.id === selectedProjectId.value)) {
      selectedProjectId.value = list[0].id
    }
  },
  { immediate: true },
)

const selectedProject = computed(
  () => unfilledProjects.value.find((p) => p.id === selectedProjectId.value) || null,
)

const selectedPoolStudents = computed(() =>
  selectedProject.value ? getProjectSupplementPool(selectedProject.value.id) : [],
)

function poolCount(projectId) {
  return getProjectSupplementPool(projectId).length
}

const workdayOptions = Array.from({ length: 10 }, (_, idx) => ({
  value: idx + 1,
  label: `${idx + 1} 个工作日`,
}))

function handleOpen() {
  openSupplementWindow(durationWorkdays.value)
}

function openCloseDialog() {
  closeModal.reason = ''
  closeModal.error = ''
  closeModal.show = true
}

function submitClose() {
  const len = closeModal.reason.trim().length
  if (len < 2 || len > 200) {
    closeModal.error = '关闭事由必填，需 2–200 字。'
    return
  }
  if (closeSupplementWindow(closeModal.reason)) {
    closeModal.show = false
  }
}

function handleEsc(e) {
  if (e.key === 'Escape' && closeModal.show) {
    closeModal.show = false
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
  <section class="admin-supplement-page">
    <header class="page-header">
      <div>
        <h1>补录管理</h1>
        <p>控制补录窗口开启时长与提前关闭事由，并公示未匹配学生与未招满项目池。</p>
      </div>
    </header>

    <div class="info-banner">
      <NavIcon name="layers" :size="17" />
      <span>
        补录公示说明：补录按项目划分，右侧仅公示首轮投递该项目且录取失败进入补录池的学生（导师可对其主动邀约）；补录阶段新投递的学生由导师按正常流程筛选录取。
      </span>
    </div>

    <!-- Window Control Card -->
    <section class="boss-card window-card">
      <template v-if="win?.open">
        <div class="window-state">
          <span class="pulse-dot" aria-hidden="true"></span>
          <div>
            <strong>补录窗口开启中</strong>
            <p>将于 <b>{{ formatDateDeadline(win.closesAt) }}</b> 自动关闭</p>
          </div>
        </div>
        <button type="button" class="btn-danger-outline" @click="openCloseDialog">
          关闭补录窗口
        </button>
      </template>

      <template v-else>
        <div class="window-state">
          <span class="closed-dot" aria-hidden="true"></span>
          <div>
            <strong>补录窗口已关闭</strong>
            <p v-if="win?.closeReason">
              上次关闭：{{ formatDateTime(win.closedAt) }} · 事由：{{ win.closeReason }}
            </p>
            <p v-else>开启后将按设定工作日自动计算截止时间</p>
          </div>
        </div>

        <div class="open-controls">
          <div class="duration-select-wrap">
            <BossSelect
              v-model="durationWorkdays"
              prefix="开启时长"
              :options="workdayOptions"
            />
          </div>
          <button type="button" class="btn-primary" @click="handleOpen">
            开启补录窗口
          </button>
        </div>
      </template>
    </section>

    <!-- 2-Column Project-Scoped Pool Publicity -->
    <div class="pool-grid">
      <section class="boss-card pool-card">
        <header class="pool-head">
          <h2>未招满开放项目（{{ unfilledProjects.length }}）</h2>
          <span class="status-chip teal">点击查看补录池</span>
        </header>

        <div v-if="unfilledProjects.length === 0" class="empty-pool">暂无未招满项目</div>
        <div v-else class="pool-list">
          <button
            v-for="p in unfilledProjects"
            :key="p.id"
            type="button"
            class="pool-item clickable"
            :class="{ selected: selectedProject?.id === p.id }"
            @click="selectedProjectId = p.id"
          >
            <div class="item-top">
              <strong>{{ p.title }}</strong>
              <span class="remain-tag">剩余 {{ p.quota - p.committed }} 名额</span>
            </div>
            <div class="item-sub item-sub-row">
              <span>{{ p.team_name }} · 绩点 {{ p.gpa_req }} · 四六级 {{ p.cet_req }}</span>
              <span class="status-chip" :class="poolCount(p.id) > 0 ? 'warning' : 'neutral'">
                补录池 {{ poolCount(p.id) }} 人
              </span>
            </div>
          </button>
        </div>
      </section>

      <section class="boss-card pool-card">
        <header class="pool-head">
          <h2>
            {{ selectedProject ? `「${selectedProject.title}」补录池学生` : '项目补录池学生' }}
          </h2>
          <span class="status-chip warning">按项目隔离</span>
        </header>

        <div v-if="!selectedProject" class="empty-pool">请先选择左侧未招满项目</div>
        <div v-else-if="selectedPoolStudents.length === 0" class="empty-pool">
          该项目补录池暂无学生
        </div>
        <div v-else class="pool-list">
          <div
            v-for="s in selectedPoolStudents"
            :key="`${selectedProject.id}-${s.id}`"
            class="pool-item"
          >
            <div class="item-top">
              <div class="student-name-group">
                <strong>{{ s.name }}</strong>
                <span class="item-muted">{{ s.number }}</span>
                <span class="status-chip warning">
                  {{ s.pool_source || '首轮落选' }}
                </span>
              </div>
              <span class="status-chip" :class="s.invited ? 'success' : 'neutral'">
                {{ s.invited ? '已发邀约' : '待邀约' }}
              </span>
            </div>
            <div class="item-sub">
              {{ s.major || '-' }} · {{ s.grade || '-' }} · 绩点 {{ s.gpa_rank || '未填' }} · {{ s.cet_level || '未填' }}
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Close Reason Modal -->
    <Transition name="dialog-fade">
      <div v-if="closeModal.show" class="modal-backdrop" @click.self="closeModal.show = false">
        <form class="modal-panel" @submit.prevent="submitClose">
          <header class="modal-head">
            <div>
              <h2>关闭补录窗口</h2>
              <p>提前关闭后，学生补录投递与招募者反向邀约入口将立即停用。</p>
            </div>
            <button type="button" class="close-btn" @click="closeModal.show = false">
              <NavIcon name="close" :size="18" />
            </button>
          </header>

          <div class="modal-body">
            <div class="label-row">
              <label class="field-label" for="close-reason-input">关闭事由（2–200 字，必填）</label>
              <span class="char-counter">{{ closeModal.reason.trim().length }} / 200</span>
            </div>
            <textarea
              id="close-reason-input"
              v-model="closeModal.reason"
              rows="3"
              maxlength="200"
              class="field-textarea"
              placeholder="如：本轮补录名额已全部匹配完成"
              autofocus
            ></textarea>
            <p v-if="closeModal.error" class="field-error" role="alert">
              {{ closeModal.error }}
            </p>
          </div>

          <footer class="modal-actions">
            <button type="button" class="btn-ghost" @click="closeModal.show = false">取消</button>
            <button type="submit" class="btn-danger">确认关闭</button>
          </footer>
        </form>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.info-banner {
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 10px;
  background-color: #eefafa;
  border: 1px solid #cceeee;
  color: #0b6e6f;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.window-card {
  padding: 20px 24px;
  margin-bottom: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.window-state {
  display: flex;
  align-items: center;
  gap: 12px;
}

.window-state strong {
  display: block;
  font-size: 15.5px;
  color: var(--text-primary);
}

.window-state p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--text-secondary);
}

.pulse-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background-color: #10b981;
  box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.16);
  flex-shrink: 0;
}

.closed-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background-color: var(--warning);
  box-shadow: 0 0 0 5px rgba(245, 158, 11, 0.16);
  flex-shrink: 0;
}

.open-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.duration-select-wrap {
  width: 220px;
}

.btn-danger-outline {
  height: 36px;
  padding: 0 18px;
  border-radius: 8px;
  border: 1px solid #fecaca;
  background-color: #ffffff;
  color: var(--danger);
  font-size: 13.5px;
  font-weight: 500;
}

.btn-danger-outline:hover {
  background-color: var(--danger-soft);
  border-color: var(--danger);
}

.pool-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.pool-card {
  padding: 20px 22px;
}

.pool-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.pool-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
}

.pool-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pool-item {
  width: 100%;
  text-align: left;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--border-light);
  background-color: #fafcfc;
}

.pool-item.clickable {
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}

.pool-item.clickable:hover {
  border-color: var(--brand-border);
}

.pool-item.clickable.selected {
  border-color: var(--brand);
  background-color: #f2fbfb;
}

.student-name-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.item-sub-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.item-top strong {
  font-size: 14px;
  color: var(--text-primary);
}

.item-muted {
  font-size: 12px;
  color: var(--text-muted);
}

.remain-tag {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--danger);
  white-space: nowrap;
}

.item-sub {
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.empty-pool {
  padding: 36px 12px;
  text-align: center;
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
  max-width: 460px;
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
}

.label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.field-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.char-counter {
  font-size: 12px;
  color: var(--text-muted);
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

@media (max-width: 820px) {
  .pool-grid {
    grid-template-columns: 1fr;
  }
}
</style>
