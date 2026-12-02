<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  appStore,
  formatDateShort,
  getProjectPhaseInfo,
  isOfficialProject,
  showToast,
} from '../stores/appStore'
import BossSelect from '../components/BossSelect.vue'
import ProjectDetailCard from '../components/ProjectDetailCard.vue'

const router = useRouter()
const filters = appStore.projectExploreFilters

const isMobile = ref(false)
let mediaQuery = null

function syncMobile() {
  if (mediaQuery) {
    isMobile.value = mediaQuery.matches
  }
}

onMounted(() => {
  mediaQuery = window.matchMedia('(max-width: 960px)')
  syncMobile()
  mediaQuery.addEventListener('change', syncMobile)
})

onBeforeUnmount(() => {
  if (mediaQuery) {
    mediaQuery.removeEventListener('change', syncMobile)
  }
})

const selectedId = ref(appStore.projects[0]?.id || null)

const typeTabs = computed(() => ['全部', ...appStore.constants.PROJECT_TYPES])

const gradeOptions = computed(() => {
  const unique = Array.from(
    new Set(
      appStore.projects
        .flatMap((p) => (p.grade_req || '').split(','))
        .map((g) => g.trim())
        .filter((g) => g && g !== '不限'),
    ),
  )
    .sort()
    .reverse()
  return [
    { value: '', label: '不限' },
    ...unique.map((g) => ({ value: g, label: g })),
  ]
})

const directionOptions = computed(() => {
  const unique = Array.from(
    new Set(appStore.projects.flatMap((p) => p.directions || [])),
  ).sort()
  return [
    { value: '', label: '不限' },
    ...unique.map((d) => ({ value: d, label: d })),
  ]
})

const filteredProjects = computed(() => {
  const kw = filters.appliedQuery.trim().toLowerCase()
  const sk = filters.skill.trim().toLowerCase()

  return appStore.projects.filter((p) => {
    if (filters.type && p.type !== filters.type) {
      return false
    }
    if (filters.grade) {
      const req = p.grade_req || '不限'
      if (req !== '不限' && !req.includes(filters.grade)) {
        return false
      }
    }
    if (filters.direction && !(p.directions || []).includes(filters.direction)) {
      return false
    }
    if (sk) {
      const hay = `${p.title} ${p.description || ''} ${(p.directions || []).join(' ')}`.toLowerCase()
      if (!hay.includes(sk)) {
        return false
      }
    }
    if (kw) {
      const hay = `${p.title} ${p.team_name || ''} ${p.recruiter_name || ''} ${p.description || ''} ${(p.directions || []).join(' ')}`.toLowerCase()
      if (!hay.includes(kw)) {
        return false
      }
    }
    return true
  })
})

const selectedProject = computed(() => {
  return filteredProjects.value.find((p) => p.id === selectedId.value) || null
})

const hasActiveFilters = computed(() => {
  return (
    Boolean(filters.type) ||
    Boolean(filters.grade) ||
    Boolean(filters.direction) ||
    Boolean(filters.skill.trim()) ||
    Boolean(filters.appliedQuery.trim())
  )
})

watch(
  filteredProjects,
  (list) => {
    if (list.length === 0) {
      selectedId.value = null
      return
    }
    if (!list.some((p) => p.id === selectedId.value)) {
      selectedId.value = list[0].id
    }
  },
  { immediate: true },
)

function chooseType(tab) {
  filters.type = tab === '全部' ? '' : tab
}

function handleSearch() {
  filters.appliedQuery = filters.searchInput
}

function resetFilters() {
  filters.searchInput = ''
  filters.appliedQuery = ''
  filters.type = ''
  filters.grade = ''
  filters.direction = ''
  filters.skill = ''
  showToast('已重置筛选条件')
}

function handleCardClick(project) {
  if (isMobile.value) {
    router.push(`/opportunity/${project.id}`)
    return
  }
  selectedId.value = project.id
}

function teamColor(id) {
  const palette = ['#00bebd', '#2f80ed', '#4c566a', '#6366f1', '#0ea5e9', '#10b981']
  return palette[(id - 1) % palette.length]
}

function phaseInfo(project) {
  return getProjectPhaseInfo(project)
}

function isProjectActive(project) {
  const p = phaseInfo(project).phase
  return p === 'recruiting' || p === 'supplement'
}

function appliedBadgeLabel(project) {
  const st = project.applied?.status
  if (!st) return ''
  return appStore.constants.APPLICATION_STATUS[st] || st
}
</script>

<template>
  <div class="projects-explore">
    <!-- Full-Width Dark Sub-Header (flush beneath TopNavLayout header) -->
    <section class="dark-search-banner" aria-label="项目搜索与分类">
      <div class="banner-inner">
        <div class="type-tabs" role="tablist" aria-label="项目类型">
          <button
            v-for="tab in typeTabs"
            :key="tab"
            type="button"
            role="tab"
            class="type-tab"
            :class="{ active: (tab === '全部' && !filters.type) || filters.type === tab }"
            :aria-selected="(tab === '全部' && !filters.type) || filters.type === tab"
            @click="chooseType(tab)"
          >
            {{ tab }}
          </button>
        </div>

        <form class="search-pill-box" @submit.prevent="handleSearch">
          <span class="search-icon" aria-hidden="true">
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
              <circle cx="9" cy="9" r="6" stroke="#9ca3af" stroke-width="1.8" />
              <path
                d="M13.5 13.5L17 17"
                stroke="#9ca3af"
                stroke-width="1.8"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <input
            v-model="filters.searchInput"
            type="text"
            class="search-input"
            placeholder="搜索项目名称、团队或研究方向"
          />
          <button type="submit" class="search-submit">搜索</button>
        </form>
      </div>
    </section>

    <!-- Filter Pill Bar -->
    <section class="filter-bar" aria-label="项目筛选">
      <div class="filter-left">
        <BossSelect
          v-model="filters.grade"
          variant="pill"
          placeholder="年级要求"
          :options="gradeOptions"
        />

        <BossSelect
          v-model="filters.direction"
          variant="pill"
          placeholder="项目方向"
          :options="directionOptions"
        />

        <div class="skill-input-pill" :class="{ filled: Boolean(filters.skill.trim()) }">
          <svg
            class="skill-icon"
            viewBox="0 0 16 16"
            width="13"
            height="13"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5.5 4.5L2.5 8L5.5 11.5M10.5 4.5L13.5 8L10.5 11.5M8.8 3.2L7.2 12.8"
              stroke="currentColor"
              stroke-width="1.3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <input
            v-model="filters.skill"
            type="text"
            class="skill-input"
            placeholder="输入技能关键词（如 Python）"
            aria-label="技能关键词"
          />
          <button
            v-if="filters.skill"
            type="button"
            class="skill-clear"
            aria-label="清除技能关键词"
            @click="filters.skill = ''"
          >
            ×
          </button>
        </div>
      </div>

      <div class="filter-right">
        <span class="result-count">共 {{ filteredProjects.length }} 个项目</span>
        <button
          type="button"
          class="clear-btn"
          :class="{ highlighted: hasActiveFilters }"
          @click="resetFilters"
        >
          清空
        </button>
      </div>
    </section>

    <!-- Two-Column Split View -->
    <div class="split-workspace">
      <!-- Left List Column -->
      <aside class="left-list-col" aria-label="项目列表">
        <div v-if="filteredProjects.length === 0" class="empty-list-card">
          <h3>没有符合条件的项目</h3>
          <p>可以尝试放宽年级、方向或技能关键词筛选条件。</p>
          <button type="button" class="btn-primary btn-sm" @click="resetFilters">
            重置全部筛选
          </button>
        </div>

        <div v-else class="card-stack">
          <article
            v-for="project in filteredProjects"
            :key="project.id"
            class="project-card"
            :class="{ active: !isMobile && project.id === selectedId }"
            tabindex="0"
            @click="handleCardClick(project)"
            @keydown.enter.prevent="handleCardClick(project)"
          >
            <div class="card-top-body">
              <div class="card-title-row">
                <h2 class="card-title" :title="project.title">{{ project.title }}</h2>
                <span
                  class="card-quota"
                  :class="{ closed: !isProjectActive(project) }"
                >
                  {{ project.committed }}/{{ project.quota }} 名额
                </span>
              </div>

              <div class="card-tags">
                <span class="tag-pill type">{{ project.type }}</span>
                <span
                  class="tag-pill"
                  :class="isOfficialProject(project) ? 'official' : 'unofficial'"
                >
                  {{ isOfficialProject(project) ? '官方项目' : '非官方' }}
                </span>
                <span
                  v-if="phaseInfo(project).phase === 'supplement'"
                  class="tag-pill supplement"
                >
                  {{ phaseInfo(project).label }}
                </span>
                <span class="tag-pill">{{ project.grade_req || '不限' }}</span>
                <span class="tag-pill">绩点 {{ project.gpa_req || '不限' }}</span>
                <span class="tag-pill">{{ project.cet_req || '不限' }}</span>
                <span
                  v-if="project.applied"
                  class="tag-pill applied"
                >
                  {{ appliedBadgeLabel(project) }}
                </span>
              </div>
            </div>

            <div class="card-bottom-footer">
              <div class="team-info">
                <span
                  class="team-badge"
                  :style="{ backgroundColor: teamColor(project.id) }"
                  aria-hidden="true"
                >
                  {{ (project.team_name || '团').slice(0, 1) }}
                </span>
                <span class="team-label">
                  {{ project.team_name }} · {{ project.first_owner?.name || project.recruiter_name }}
                </span>
              </div>

              <div class="footer-right-meta">
                <span
                  class="card-deadline"
                  :class="{
                    closed: !isProjectActive(project),
                    supplement: phaseInfo(project).phase === 'supplement',
                  }"
                >
                  {{
                    phaseInfo(project).phase === 'recruiting'
                      ? `截止 ${formatDateShort(project.deadline)}`
                      : phaseInfo(project).label
                  }}
                </span>
                <span v-if="isMobile" class="mobile-detail-arrow">详情 ›</span>
              </div>
            </div>
          </article>
        </div>
      </aside>

      <!-- Right Sticky Scrollable Detail Column (Desktop only) -->
      <div v-if="!isMobile" class="right-detail-col">
        <ProjectDetailCard :project="selectedProject" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.dark-search-banner {
  width: 100%;
  background-color: var(--header-bg);
  background-image: radial-gradient(
    ellipse 380px 90px at 14% 0%,
    rgba(0, 190, 189, 0.2),
    transparent 70%
  );
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  color: #ffffff;
}

.banner-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 14px 20px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.type-tabs {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-shrink: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.type-tabs::-webkit-scrollbar {
  display: none;
}

.type-tab {
  position: relative;
  padding: 7px 2px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.84);
  white-space: nowrap;
  transition: color 0.16s ease;
}

.type-tab:hover {
  color: #ffffff;
}

.type-tab.active {
  color: var(--brand);
  font-weight: 600;
}

.type-tab.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  border-radius: 2px;
  background-color: var(--brand);
}

.search-pill-box {
  flex: 1;
  max-width: 560px;
  height: 46px;
  background-color: #ffffff;
  border: 2px solid var(--brand);
  border-radius: 999px;
  display: flex;
  align-items: center;
  padding: 3px 3px 3px 16px;
  gap: 10px;
}

.search-icon {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: var(--text-primary);
}

.search-input::placeholder {
  color: #9ca3af;
}

.search-submit {
  height: 36px;
  padding: 0 26px;
  border-radius: 999px;
  background-color: var(--brand);
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 0.18s ease;
}

.search-submit:hover {
  background-color: var(--brand-dark);
}

.filter-bar {
  max-width: 1200px;
  margin: 16px auto 14px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.filter-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.skill-input-pill {
  height: 34px;
  padding: 0 10px 0 11px;
  border-radius: 8px;
  background-color: #ffffff;
  border: 1px solid transparent;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 210px;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.skill-input-pill:hover {
  box-shadow: 0 2px 8px rgba(0, 190, 189, 0.12);
}

.skill-input-pill:focus-within,
.skill-input-pill.filled {
  border-color: var(--brand);
  box-shadow: 0 0 0 2px rgba(0, 190, 189, 0.1);
}

.skill-icon {
  color: #9ca3af;
  flex-shrink: 0;
  transition: color 0.16s ease;
}

.skill-input-pill:focus-within .skill-icon,
.skill-input-pill.filled .skill-icon {
  color: var(--brand-dark);
}

.skill-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: var(--text-primary);
}

.skill-input::placeholder {
  color: #9ca3af;
}

.skill-clear {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-color: #eef1f4;
  color: #6b7280;
  font-size: 13px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.skill-clear:hover {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.filter-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.result-count {
  font-size: 13px;
  color: var(--text-muted);
}

.clear-btn {
  font-size: 13px;
  color: #666666;
  padding: 5px 10px;
  border-radius: 6px;
  transition: color 0.16s ease, background-color 0.16s ease;
}

.clear-btn:hover,
.clear-btn.highlighted {
  color: var(--brand-dark);
}

.clear-btn:hover {
  background-color: rgba(255, 255, 255, 0.8);
}

.split-workspace {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.left-list-col {
  width: 380px;
  flex-shrink: 0;
}

.card-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.project-card {
  background-color: var(--card-bg);
  border-radius: var(--radius-card);
  border: 1.5px solid transparent;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.12s ease;
}

.project-card:active {
  background-color: #f6fbfb;
}

@media (hover: hover) {
  .project-card:hover {
    box-shadow: 0 6px 18px rgba(0, 190, 189, 0.1);
  }

  .project-card:hover .card-title {
    color: var(--brand-dark);
  }
}

.project-card.active {
  border-color: var(--brand);
  box-shadow: 0 6px 20px rgba(0, 190, 189, 0.15);
}

.card-top-body {
  padding: 16px 18px 14px;
}

.card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.16s ease;
}

.project-card.active .card-title {
  color: var(--brand-dark);
}

.card-quota {
  font-size: 14px;
  font-weight: 600;
  color: var(--danger);
  white-space: nowrap;
  flex-shrink: 0;
}

.card-quota.closed {
  color: var(--text-muted);
}

.card-tags {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-pill {
  background-color: #f5f6f7;
  color: var(--text-secondary);
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 4px;
  line-height: 1.4;
}

.tag-pill.type {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  font-weight: 500;
}

.tag-pill.official {
  background-color: #ecfdf5;
  color: #059669;
  font-weight: 500;
}

.tag-pill.unofficial {
  background-color: #f3f4f6;
  color: #6b7280;
}

.tag-pill.supplement {
  background-color: #fffbeb;
  color: #d97706;
  font-weight: 600;
}

.tag-pill.applied {
  background-color: var(--warning-soft);
  color: #d97706;
  font-weight: 500;
}

.card-deadline.supplement {
  color: #d97706;
  font-weight: 600;
}

.card-bottom-footer {
  background: linear-gradient(90deg, #f6fafa 0%, #f9fbfb 100%);
  padding: 10px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.team-info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.team-badge {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.team-label {
  font-size: 13px;
  color: #333333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.footer-right-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.card-deadline {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
  flex-shrink: 0;
}

.card-deadline.closed {
  color: var(--text-muted);
}

.mobile-detail-arrow {
  font-size: 12px;
  font-weight: 600;
  color: var(--brand-dark);
}

.empty-list-card {
  background-color: #ffffff;
  border-radius: var(--radius-card);
  padding: 40px 24px;
  text-align: center;
  box-shadow: var(--shadow-card);
}

.empty-list-card h3 {
  margin: 0;
  font-size: 16px;
  color: var(--text-primary);
}

.empty-list-card p {
  margin: 8px 0 18px;
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.5;
}

.right-detail-col {
  flex: 1;
  min-width: 0;
  position: sticky;
  top: 72px;
  max-height: calc(100vh - 96px);
  overflow-y: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  border-radius: var(--radius-card);
}

.right-detail-col::-webkit-scrollbar {
  display: none;
}

@media (max-width: 960px) {
  .banner-inner {
    flex-direction: column;
    align-items: stretch;
    padding: 10px 14px 14px;
    gap: 10px;
  }

  .type-tabs {
    -webkit-overflow-scrolling: touch;
    overscroll-behavior-x: contain;
  }

  .search-pill-box {
    max-width: 100%;
    height: 42px;
    padding: 3px 3px 3px 14px;
  }

  .search-submit {
    height: 32px;
    padding: 0 18px;
  }

  .filter-bar {
    padding: 0 14px;
    margin: 12px auto 12px;
    gap: 10px;
  }

  .split-workspace {
    flex-direction: column;
    padding: 0 14px;
  }

  .left-list-col {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .search-input,
  .skill-input {
    font-size: 16px;
  }
}

@media (max-width: 640px) {
  .skill-input-pill {
    width: 100%;
    min-width: 0;
  }

  .filter-right {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
