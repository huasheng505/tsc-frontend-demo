<script setup>
import { computed, ref, watch } from 'vue'
import {
  appStore,
  getProjectSupplementPool,
  roomState,
  sendSupplementInvite,
} from '../stores/appStore'
import NavIcon from '../components/NavIcon.vue'

const selectedProjectId = ref(null)

const win = computed(() => appStore.supplementWindow)

const unfilledProjects = computed(() => {
  const uid = appStore.user?.id
  return appStore.projects.filter(
    (p) =>
      (p.recruiter_id === uid || p.backing_teacher_id === uid) &&
      roomState(p) === '报名中' &&
      Number(p.committed) < Number(p.quota),
  )
})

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

const projectPoolStudents = computed(() =>
  selectedProject.value ? getProjectSupplementPool(selectedProject.value.id) : [],
)

function poolCount(projectId) {
  return getProjectSupplementPool(projectId).length
}

function handleInvite(studentId) {
  if (!selectedProject.value || !win.value?.open) return
  sendSupplementInvite(selectedProject.value.id, studentId)
}
</script>

<template>
  <section class="recruiter-supplement">
    <header class="page-header">
      <div>
        <h1>补录邀约</h1>
        <p>补录以项目为单位：仅首轮投递该项目且录取失败进入补录池的学生可由导师主动邀约；补录阶段新投递的学生请在「项目招募」中按正常流程筛选录取。</p>
      </div>
    </header>

    <div class="window-banner" :class="win?.open ? 'open' : 'closed'" role="status">
      <NavIcon :name="win?.open ? 'inbox' : 'shield'" :size="17" />
      <span>
        {{
          win?.open
            ? '补录窗口已开启：先在左侧选择您的未招满项目，再向该项目补录池中（首轮投递未录取）的学生发起主动邀约。'
            : '补录窗口未开启，暂不能发送补录邀约。'
        }}
      </span>
    </div>

    <div class="pairing-grid">
      <!-- Left: My Unfilled Projects -->
      <section class="boss-card pool-panel">
        <header class="panel-head">
          <h2>我的未招满项目（{{ unfilledProjects.length }}）</h2>
          <span>点击切换对应项目补录池</span>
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
            @click="selectedProjectId = p.id"
          >
            <div class="item-top">
              <strong>{{ p.title }}</strong>
            </div>
            <div class="item-meta">
              {{ p.team_name }} · 绩点 {{ p.gpa_req }} · 四六级 {{ p.cet_req }}
            </div>
            <div class="item-bottom">
              <div class="mini-tags">
                <span class="status-chip teal">{{ p.type }}</span>
                <span class="status-chip" :class="poolCount(p.id) > 0 ? 'warning' : 'neutral'">
                  补录池 {{ poolCount(p.id) }} 人
                </span>
              </div>
              <span class="group-count">已录 {{ p.committed }}/{{ p.quota }}</span>
            </div>
          </button>
        </div>
      </section>

      <!-- Right: Project-scoped Supplement Pool -->
      <section class="boss-card pool-panel">
        <header class="panel-head">
          <h2>
            {{ selectedProject ? `「${selectedProject.title}」补录池` : '项目补录池' }}
          </h2>
          <span>仅含首轮投递本项目且录取失败的学生</span>
        </header>

        <div v-if="!selectedProject" class="empty-panel">
          请先在左侧选择一个名额未满的项目
        </div>

        <template v-else>
          <div class="project-pool-summary">
            <span>
              已录 <strong>{{ selectedProject.committed }}/{{ selectedProject.quota }}</strong>
            </span>
            <span>年级 {{ selectedProject.grade_req || '不限' }} · 绩点 {{ selectedProject.gpa_req || '不限' }}</span>
          </div>

          <div v-if="projectPoolStudents.length === 0" class="empty-panel">
            「{{ selectedProject.title }}」补录池暂无学生（仅首轮投递本项目且录取失败的学生会进入此处）
          </div>

          <div v-else class="select-list">
            <article
              v-for="s in projectPoolStudents"
              :key="`${selectedProject.id}-${s.id}`"
              class="candidate-card"
            >
              <div class="item-top">
                <div class="cand-title-group">
                  <strong>{{ s.name }}</strong>
                </div>
                <span v-if="s.preference_order" class="order-chip">
                  第 {{ s.preference_order }} 志愿
                </span>
              </div>

              <div class="item-meta">
                {{ s.major || '-' }} · {{ s.grade || '-' }} · 绩点 {{ s.gpa_rank || '未填' }} · {{ s.cet_level || '未填' }}
              </div>

              <div v-if="(s.skills && s.skills.length) || (s.interests && s.interests.length)" class="mini-tags">
                <span v-for="sk in s.skills" :key="`sk-${sk}`" class="mini-tag">{{ sk }}</span>
                <span v-for="it in s.interests" :key="`it-${it}`" class="mini-tag interest">{{ it }}</span>
              </div>

              <div class="cand-footer">
                <span class="group-count">入组 {{ s.joined_group_count || 0 }} 组</span>

                <span v-if="s.invited" class="status-chip success">
                  已发邀约 · 待确认
                </span>
                <button
                  v-else
                  type="button"
                  class="btn-primary btn-sm"
                  :disabled="!win?.open"
                  @click="handleInvite(s.id)"
                >
                  {{ win?.open ? '发起补录邀约' : '窗口未开启' }}
                </button>
              </div>
            </article>
          </div>
        </template>
      </section>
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
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 16px;
  align-items: start;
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
  flex-wrap: wrap;
  gap: 8px;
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

.candidate-card {
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid #e6eaef;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.cand-title-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.item-top strong {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.select-item.selected .item-top strong {
  color: var(--brand-dark);
}

.order-chip {
  font-size: 12px;
  color: var(--brand-dark);
  background-color: var(--brand-soft);
  padding: 2px 8px;
  border-radius: 6px;
  font-weight: 500;
}

.item-meta {
  font-size: 12.5px;
  color: var(--text-secondary);
}

.item-bottom,
.cand-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.cand-footer {
  padding-top: 4px;
  border-top: 1px dashed #eef1f5;
}

.mini-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.mini-tag {
  font-size: 11.5px;
  padding: 2px 7px;
  border-radius: 5px;
  background-color: #f3f4f6;
  color: #4b5563;
}

.mini-tag.interest {
  background-color: #f0fdfa;
  color: #0f766e;
}

.group-count {
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
}

.project-pool-summary {
  padding: 10px 12px;
  border-radius: 8px;
  background-color: #f8fafb;
  border: 1px solid #eef2f5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.project-pool-summary strong {
  color: var(--text-primary);
}

.empty-panel {
  padding: 40px 16px;
  text-align: center;
  font-size: 13px;
  color: var(--text-muted);
}

@media (max-width: 860px) {
  .pairing-grid {
    grid-template-columns: 1fr;
  }
}
</style>
