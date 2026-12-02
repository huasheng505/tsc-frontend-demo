<script setup>
import { computed } from 'vue'
import {
  appStore,
  canManageProject,
  formatDateTime,
  getProjectPhaseInfo,
  hasStudentExitedProject,
  isOfficialProject,
  openApplyDialog,
} from '../stores/appStore'

const props = defineProps({
  project: {
    type: Object,
    default: null,
  },
  standalone: {
    type: Boolean,
    default: false,
  },
})

const phaseInfo = computed(() =>
  props.project
    ? getProjectPhaseInfo(props.project)
    : { phase: 'closed', label: '', supplementDaysLeft: 0 },
)
const stateText = computed(() => phaseInfo.value.label)
const isOpen = computed(
  () => phaseInfo.value.phase === 'recruiting' || phaseInfo.value.phase === 'supplement',
)
const phaseTone = computed(() => {
  if (phaseInfo.value.phase === 'recruiting') return 'teal'
  if (phaseInfo.value.phase === 'supplement') return 'warning'
  return 'neutral'
})

const isTeacher = computed(() => appStore.user?.role === 'teacher')
const isOwner = computed(() => canManageProject(props.project))
const isExited = computed(() =>
  props.project ? hasStudentExitedProject(props.project.id) : false,
)

const mayApply = computed(() => {
  if (!props.project || isTeacher.value || isOwner.value || isExited.value) {
    return false
  }
  return isOpen.value && !props.project.applied
})

const appliedStatusLabel = computed(() => {
  const st = props.project?.applied?.status
  if (!st) return ''
  return appStore.constants.APPLICATION_STATUS[st] || st
})

const quotaPercent = computed(() => {
  if (!props.project || !props.project.quota) return 0
  return Math.min(100, Math.round(((props.project.committed || 0) / props.project.quota) * 100))
})

function handleApply() {
  if (!props.project) return
  openApplyDialog(props.project)
}
</script>

<template>
  <article v-if="project" class="detail-card" :class="{ standalone }">
    <!-- Sticky Header -->
    <header class="detail-header">
      <div class="header-left">
        <div class="title-row">
          <h1 class="detail-title">{{ project.title }}</h1>
          <span class="quota-highlight" :class="{ muted: !isOpen }">
            已录 {{ project.committed }}/{{ project.quota }}
          </span>
          <span class="status-chip" :class="phaseTone">
            {{ stateText }}
          </span>
          <span
            class="status-chip"
            :class="isOfficialProject(project) ? 'success' : 'neutral'"
          >
            {{ isOfficialProject(project) ? '官方项目' : '非官方项目' }}
          </span>
        </div>

        <div class="meta-row">
          <span class="meta-item">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
              <rect x="2.2" y="2.5" width="11.6" height="11" rx="2.2" stroke="#9ca3af" stroke-width="1.3" />
              <path d="M5 6.5H11M5 9.5H9" stroke="#9ca3af" stroke-width="1.3" stroke-linecap="round" />
            </svg>
            <span>{{ project.type }}</span>
          </span>

          <span class="meta-item">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
              <circle cx="8" cy="5.5" r="2.3" stroke="#9ca3af" stroke-width="1.3" />
              <path d="M3.5 13C4 10.6 5.8 9.4 8 9.4C10.2 9.4 12 10.6 12.5 13" stroke="#9ca3af" stroke-width="1.3" stroke-linecap="round" />
            </svg>
            <span>年级：{{ project.grade_req || '不限' }}</span>
          </span>

          <span class="meta-item">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
              <path d="M3 12.5V8.5M8 12.5V4.5M13 12.5V6.5" stroke="#9ca3af" stroke-width="1.5" stroke-linecap="round" />
            </svg>
            <span>绩点：{{ project.gpa_req || '不限' }}</span>
          </span>

          <span class="meta-item">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
              <path d="M8 2.5L2 5.4L8 8.3L14 5.4L8 2.5Z" stroke="#9ca3af" stroke-width="1.3" stroke-linejoin="round" />
              <path d="M4.5 7.2V10.5C4.5 11.7 6.1 12.6 8 12.6C9.9 12.6 11.5 11.7 11.5 10.5V7.2" stroke="#9ca3af" stroke-width="1.3" />
            </svg>
            <span>四六级：{{ project.cet_req || '不限' }}</span>
          </span>

          <span class="meta-item">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="5.5" stroke="#9ca3af" stroke-width="1.3" />
              <path d="M8 5.2V8.2L10 9.6" stroke="#9ca3af" stroke-width="1.3" stroke-linecap="round" />
            </svg>
            <span>{{ project.has_interview ? '需要面试' : '无需面试' }}</span>
          </span>
        </div>
      </div>

      <div class="header-actions">
        <span v-if="isTeacher" class="status-chip neutral">教师端仅支持浏览</span>

        <template v-else-if="isOwner">
          <span class="status-chip teal">我负责的项目</span>
          <router-link :to="`/managed/${project.id}`" class="btn-progress">
            进入项目管理
          </router-link>
        </template>

        <button v-else-if="isExited" type="button" class="btn-disabled" disabled>
          已退出，不可再投
        </button>

        <button
          v-else-if="mayApply"
          type="button"
          class="btn-apply"
          @click="handleApply"
        >
          {{ phaseInfo.phase === 'supplement' ? '补录投递' : '投递项目' }}
        </button>

        <template v-else-if="project.applied">
          <span class="status-chip warning">{{ appliedStatusLabel }}</span>
          <router-link to="/student/applications" class="btn-progress">
            查看我的投递
          </router-link>
        </template>

        <button v-else type="button" class="btn-disabled" disabled>
          {{ stateText }}
        </button>
      </div>
    </header>

    <!-- Supplement Notice Banner -->
    <div v-if="phaseInfo.phase === 'supplement'" class="returned-banner" role="status">
      <strong>5 日补录阶段进行中（剩 {{ phaseInfo.supplementDaysLeft }} 天）：</strong>
      <span>未投递且符合条件的同学可继续正常投递；首轮待补录名单中的同学将由项目责任人审核或发起邀约。</span>
    </div>

    <!-- Detail Body -->
    <div class="detail-body">
      <!-- Direction Tags -->
      <div v-if="project.directions?.length" class="directions-row">
        <span v-for="dir in project.directions" :key="dir" class="direction-pill">
          {{ dir }}
        </span>
      </div>

      <!-- Description -->
      <section class="detail-section">
        <h2 class="section-title">项目介绍</h2>
        <p class="description-text">{{ project.description || '暂无详细介绍。' }}</p>
      </section>

      <!-- Requirements & Quota Grid -->
      <section class="detail-section">
        <h2 class="section-title">招募要求与名额进度</h2>
        <div class="specs-grid">
          <div class="spec-item">
            <span class="spec-label">已录取 / 总名额</span>
            <div class="spec-value quota-val">
              <strong>{{ project.committed }} / {{ project.quota }} 名</strong>
              <div class="quota-track" aria-hidden="true">
                <div class="quota-fill" :style="{ width: `${quotaPercent}%` }"></div>
              </div>
            </div>
          </div>

          <div class="spec-item">
            <span class="spec-label">已投递人数</span>
            <span class="spec-value">{{ project.application_count ?? 0 }} 人</span>
          </div>

          <div class="spec-item">
            <span class="spec-label">报名截止时间</span>
            <span class="spec-value">{{ formatDateTime(project.deadline) }}</span>
          </div>

          <div class="spec-item">
            <span class="spec-label">年级要求</span>
            <span class="spec-value">{{ project.grade_req || '不限' }}</span>
          </div>

          <div class="spec-item">
            <span class="spec-label">绩点排名</span>
            <span class="spec-value">{{ project.gpa_req || '不限' }}</span>
          </div>

          <div class="spec-item">
            <span class="spec-label">四六级要求</span>
            <span class="spec-value">{{ project.cet_req || '不限' }}</span>
          </div>

          <div class="spec-item">
            <span class="spec-label">面试环节</span>
            <span class="spec-value">{{ project.has_interview ? '需要面试' : '无需面试' }}</span>
          </div>

          <div class="spec-item">
            <span class="spec-label">是否提供工位</span>
            <span class="spec-value">{{ project.provides_workstation ? '提供' : '不提供' }}</span>
          </div>

          <div class="spec-item">
            <span class="spec-label">导师联系邮箱</span>
            <span class="spec-value">{{ project.contact_email || '未填写' }}</span>
          </div>

          <div v-if="project.project_contact" class="spec-item">
            <span class="spec-label">项目联系方式</span>
            <span class="spec-value">{{ project.project_contact }}</span>
          </div>

          <div v-if="project.applied" class="spec-item">
            <span class="spec-label">当前投递状态</span>
            <span class="spec-value">
              {{ appliedStatusLabel }}
              <template v-if="project.applied.preference_order">
                （第 {{ project.applied.preference_order }} 志愿）
              </template>
            </span>
          </div>
        </div>
      </section>

      <!-- Team & Owners Card -->
      <section class="team-footer-card">
        <div class="team-left">
          <span class="team-avatar" aria-hidden="true">
            {{ (project.team_name || '团').slice(0, 1) }}
          </span>
          <div class="team-meta">
            <div class="team-name">{{ project.team_name || '招募团队' }}</div>
            <div class="team-sub">
              <span>
                第一责任人：{{
                  project.first_owner
                    ? `${project.first_owner.name}（${project.first_owner.number}）`
                    : '暂未指定（非官方项目）'
                }}
              </span>
              <span v-if="project.second_owners?.length" class="backing-tag">
                第二责任人：{{ project.second_owners.map((o) => o.name).join('、') }}
              </span>
            </div>
          </div>
        </div>

        <router-link
          v-if="!standalone"
          :to="`/opportunity/${project.id}`"
          class="standalone-link"
        >
          新页面查看详情 →
        </router-link>
      </section>
    </div>

    <!-- Mobile-only Fixed Bottom Action Bar in Standalone Mode -->
    <div v-if="standalone" class="mobile-bottom-cta">
      <div class="cta-quota-info">
        <strong>已录 {{ project.committed }}/{{ project.quota }} 名额</strong>
        <span>{{ stateText }}</span>
      </div>

      <div class="cta-btn-wrap">
        <span v-if="isTeacher" class="status-chip neutral">教师端仅支持浏览</span>

        <router-link
          v-else-if="isOwner"
          :to="`/managed/${project.id}`"
          class="btn-progress"
        >
          进入项目管理
        </router-link>

        <button v-else-if="isExited" type="button" class="btn-disabled" disabled>
          已退出，不可再投
        </button>

        <button
          v-else-if="mayApply"
          type="button"
          class="btn-apply"
          @click="handleApply"
        >
          {{ phaseInfo.phase === 'supplement' ? '补录投递' : '投递项目' }}
        </button>

        <router-link
          v-else-if="project.applied"
          to="/student/applications"
          class="btn-progress"
        >
          我的投递（{{ appliedStatusLabel }}）
        </router-link>

        <button v-else type="button" class="btn-disabled" disabled>
          {{ stateText }}
        </button>
      </div>
    </div>
  </article>

  <div v-else class="detail-card empty-detail">
    请选择左侧任意项目查看详情与招募要求
  </div>
</template>

<style scoped>
.detail-card {
  background-color: var(--card-bg);
  border-radius: var(--radius-card);
  border: 1px solid var(--border-light);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

.detail-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: #ffffff;
  padding: 22px 28px 18px;
  border-bottom: 1px solid #f0f2f5;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
}

.detail-card.standalone .detail-header {
  position: static;
}

.header-left {
  min-width: 0;
  flex: 1;
}

.title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.detail-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.35;
}

.quota-highlight {
  font-size: 18px;
  font-weight: 700;
  color: var(--danger);
  white-space: nowrap;
}

.quota-highlight.muted {
  color: var(--text-muted);
}

.meta-row {
  margin-top: 12px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: #4b5563;
}

.header-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  flex-shrink: 0;
}

.btn-apply {
  height: 40px;
  padding: 0 26px;
  border-radius: 8px;
  background-color: var(--brand);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  transition: background-color 0.18s ease, transform 0.15s ease;
}

.btn-apply:hover {
  background-color: var(--brand-dark);
  transform: translateY(-1px);
}

.btn-progress {
  height: 40px;
  padding: 0 20px;
  border-radius: 8px;
  border: 1px solid var(--brand-border);
  background-color: #ffffff;
  color: var(--brand-dark);
  font-size: 14px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

.btn-progress:hover {
  background-color: var(--brand-soft);
  border-color: var(--brand);
}

.btn-disabled {
  height: 40px;
  padding: 0 22px;
  border-radius: 8px;
  background-color: #f3f4f6;
  color: #9ca3af;
  font-size: 14px;
  font-weight: 500;
  cursor: not-allowed;
}

.returned-banner {
  margin: 16px 28px 0;
  padding: 12px 16px;
  border-radius: 10px;
  background-color: var(--warning-soft);
  border: 1px solid #fde68a;
  color: #92400e;
  font-size: 13px;
  line-height: 1.5;
}

.detail-body {
  padding: 20px 28px 28px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.directions-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.direction-pill {
  padding: 4px 12px;
  border-radius: 6px;
  background-color: #f5f6f7;
  color: #4b5563;
  font-size: 12.5px;
  font-weight: 500;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.description-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.85;
  color: #374151;
  white-space: pre-line;
}

.specs-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  padding: 16px 18px;
  border-radius: 10px;
  background-color: #f8fafb;
  border: 1px solid #eef2f5;
}

.spec-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spec-label {
  font-size: 12px;
  color: var(--text-muted);
}

.spec-value {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-primary);
}

.quota-val {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.quota-track {
  width: 100%;
  max-width: 140px;
  height: 5px;
  border-radius: 999px;
  background-color: #e5eaee;
  overflow: hidden;
}

.quota-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #00bebd, #009c9d);
}

.team-footer-card {
  padding: 16px 18px;
  border-radius: 10px;
  background: linear-gradient(90deg, #f3fbfb 0%, #f8fbfc 100%);
  border: 1px solid #e3f2f2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.team-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.team-avatar {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #00bebd, #009394);
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.team-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.team-sub {
  margin-top: 4px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.backing-tag {
  padding: 1px 8px;
  border-radius: 4px;
  background-color: #ffffff;
  border: 1px solid #d7efef;
  color: var(--brand-dark);
  font-size: 12px;
}

.standalone-link {
  font-size: 13px;
  font-weight: 500;
  color: var(--brand-dark);
  padding: 6px 12px;
  border-radius: 8px;
  background-color: #ffffff;
  border: 1px solid #d5efef;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.standalone-link:hover {
  background-color: var(--brand-soft);
  border-color: var(--brand);
}

.empty-detail {
  padding: 72px 24px;
  text-align: center;
  font-size: 14px;
  color: var(--text-muted);
}

.mobile-bottom-cta {
  display: none;
}

@media (max-width: 760px) {
  .detail-header {
    flex-direction: column;
    padding: 18px 18px 16px;
  }

  .detail-title {
    font-size: 19px;
  }

  .detail-card.standalone .header-actions {
    display: none;
  }

  .detail-body {
    padding: 16px 18px 22px;
    gap: 20px;
  }

  .returned-banner {
    margin: 14px 18px 0;
  }

  .specs-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 14px;
  }

  .mobile-bottom-cta {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 55;
    background-color: #ffffff;
    border-top: 1px solid #e9eef2;
    box-shadow: 0 -6px 20px rgba(15, 23, 42, 0.08);
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }

  .cta-quota-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .cta-quota-info strong {
    font-size: 14px;
    color: var(--danger);
  }

  .cta-quota-info span {
    font-size: 12px;
    color: var(--text-muted);
  }

  .cta-btn-wrap {
    flex-shrink: 0;
  }

  .mobile-bottom-cta .btn-apply,
  .mobile-bottom-cta .btn-progress,
  .mobile-bottom-cta .btn-disabled {
    height: 42px;
    padding: 0 22px;
  }
}
</style>
