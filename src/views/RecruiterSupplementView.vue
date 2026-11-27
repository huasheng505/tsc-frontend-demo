<script setup>
import { computed, ref } from 'vue'
import {
  appStore,
  roomState,
  sendSupplementInvite,
} from '../stores/appStore'
import NavIcon from '../components/NavIcon.vue'

const selectedStudent = ref(null)
const selectedProject = ref(null)

const win = computed(() => appStore.supplementWindow)
const students = computed(() => appStore.unmatchedStudents)

const unfilledProjects = computed(() => {
  const uid = appStore.user?.id
  return appStore.projects.filter(
    (p) =>
      (p.recruiter_id === uid || p.backing_teacher_id === uid) &&
      roomState(p) === '报名中' &&
      Number(p.committed) < Number(p.quota),
  )
})

function handleInvite() {
  if (!selectedStudent.value || !selectedProject.value || !win.value?.open) return
  if (sendSupplementInvite(selectedProject.value.id, selectedStudent.value.id)) {
    selectedStudent.value = null
    selectedProject.value = null
  }
}
</script>

<template>
  <section class="recruiter-supplement">
    <header class="page-header">
      <div>
        <h1>补录邀约</h1>
        <p>补录窗口开启期间，可从落选/未匹配学生池中挑选合适人选向名额未满项目发起邀约。</p>
      </div>
    </header>

    <div class="window-banner" :class="win?.open ? 'open' : 'closed'" role="status">
      <NavIcon :name="win?.open ? 'inbox' : 'shield'" :size="17" />
      <span>
        {{
          win?.open
            ? '补录窗口已开启：从左侧选择落选学生、右侧选择未招满项目，发出反向邀约后等待学生确认入组。'
            : '补录窗口未开启，暂不能发送反向邀约。'
        }}
      </span>
    </div>

    <div class="pairing-grid">
      <!-- Left: Unmatched Students -->
      <section class="boss-card pool-panel">
        <header class="panel-head">
          <h2>落选学生（{{ students.length }}）</h2>
          <span>点击选择目标学生</span>
        </header>

        <div v-if="students.length === 0" class="empty-panel">
          暂无可邀约的落选学生
        </div>

        <div v-else class="select-list">
          <button
            v-for="s in students"
            :key="s.id"
            type="button"
            class="select-item"
            :class="{ selected: selectedStudent?.id === s.id }"
            @click="selectedStudent = s"
          >
            <div class="item-top">
              <strong>{{ s.name }}</strong>
              <span class="item-number">{{ s.number }}</span>
            </div>
            <div class="item-meta">
              {{ s.major || '-' }} · {{ s.grade || '-' }} · 绩点 {{ s.gpa_rank || '未填' }} · {{ s.cet_level || '未填' }}
            </div>
            <div class="item-bottom">
              <div class="mini-tags">
                <span v-for="sk in s.skills" :key="sk" class="mini-tag">{{ sk }}</span>
              </div>
              <span class="group-count">入组 {{ s.joined_group_count || 0 }} 组</span>
            </div>
          </button>
        </div>
      </section>

      <!-- Right: Unfilled Projects -->
      <section class="boss-card pool-panel">
        <header class="panel-head">
          <h2>我的未招满项目（{{ unfilledProjects.length }}）</h2>
          <span>点击选择目标项目</span>
        </header>

        <div v-if="unfilledProjects.length === 0" class="empty-panel">
          暂无名额未满的开放项目
        </div>

        <div v-else class="select-list">
          <button
            v-for="p in unfilledProjects"
            :key="p.id"
            type="button"
            class="select-item"
            :class="{ selected: selectedProject?.id === p.id }"
            @click="selectedProject = p"
          >
            <div class="item-top">
              <strong>{{ p.title }}</strong>
              <span class="remain-text">剩余 {{ p.quota - p.committed }} 名额</span>
            </div>
            <div class="item-meta">
              {{ p.team_name }} · 绩点 {{ p.gpa_req }} · 四六级 {{ p.cet_req }}
            </div>
            <div class="item-bottom">
              <span class="status-chip teal">{{ p.type }}</span>
              <span class="group-count">已录 {{ p.committed }}/{{ p.quota }}</span>
            </div>
          </button>
        </div>
      </section>
    </div>

    <!-- Bottom Pairing Action Bar -->
    <div class="boss-card action-footer-card">
      <div class="pairing-preview">
        <span class="preview-label">当前配对：</span>
        <span class="preview-pill" :class="{ filled: Boolean(selectedStudent) }">
          {{ selectedStudent ? `${selectedStudent.name}（${selectedStudent.number}）` : '未选择学生' }}
        </span>
        <span class="preview-arrow">→</span>
        <span class="preview-pill" :class="{ filled: Boolean(selectedProject) }">
          {{ selectedProject ? selectedProject.title : '未选择项目' }}
        </span>
      </div>

      <button
        type="button"
        class="btn-primary"
        :disabled="!selectedStudent || !selectedProject || !win?.open"
        @click="handleInvite"
      >
        发送邀约
      </button>
    </div>
  </section>
</template>

<style scoped>
.window-banner {
  margin-bottom: 18px;
  padding: 13px 16px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
}

.window-banner.open {
  background-color: #eefafa;
  border: 1px solid #cceeee;
  color: #0b6e6f;
}

.window-banner.closed {
  background-color: var(--warning-soft);
  border: 1px solid #fde68a;
  color: #92400e;
}

.pairing-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.pool-panel {
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.panel-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
}

.panel-head span {
  font-size: 12px;
  color: var(--text-muted);
}

.select-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.select-item {
  width: 100%;
  text-align: left;
  padding: 14px 16px;
  border-radius: 10px;
  border: 1.5px solid #e6eaef;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 7px;
  transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}

.select-item:hover {
  border-color: var(--brand-border);
}

.select-item.selected {
  border-color: var(--brand);
  background-color: #f2fbfb;
  box-shadow: 0 4px 14px rgba(0, 190, 189, 0.12);
}

.item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.item-top strong {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.select-item.selected .item-top strong {
  color: var(--brand-dark);
}

.item-number {
  font-size: 12px;
  color: var(--text-muted);
}

.remain-text {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--danger);
  white-space: nowrap;
}

.item-meta {
  font-size: 12.5px;
  color: var(--text-secondary);
}

.item-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.mini-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.mini-tag {
  font-size: 11.5px;
  padding: 2px 7px;
  border-radius: 5px;
  background-color: #f3f4f6;
  color: #4b5563;
}

.group-count {
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
}

.empty-panel {
  padding: 40px 16px;
  text-align: center;
  font-size: 13px;
  color: var(--text-muted);
}

.action-footer-card {
  padding: 16px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.pairing-preview {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
}

.preview-label {
  color: var(--text-secondary);
  font-weight: 500;
}

.preview-pill {
  padding: 4px 12px;
  border-radius: 999px;
  background-color: #f3f4f6;
  color: var(--text-muted);
  font-size: 12.5px;
}

.preview-pill.filled {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  font-weight: 600;
}

.preview-arrow {
  color: var(--brand-dark);
  font-weight: 700;
}

@media (max-width: 820px) {
  .pairing-grid {
    grid-template-columns: 1fr;
  }
}
</style>
