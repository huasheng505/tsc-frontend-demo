<script setup>
import { computed } from 'vue'
import { appStore, getUniqueSupplementStudentCount, roomState } from '../../stores/appStore'
import NavIcon from '../../components/NavIcon.vue'

const pendingChangeCount = computed(
  () => appStore.changeRequests.filter((c) => c.status === 'pending').length,
)

const windowOpen = computed(() => Boolean(appStore.supplementWindow?.open))

const totalStudents = computed(() => appStore.adminStudents.length)
const totalProjects = computed(() => appStore.projects.length)
const totalApplications = computed(() =>
  appStore.projects.reduce((sum, p) => sum + (Number(p.application_count) || 0), 0),
)
const unmatchedCount = computed(() => getUniqueSupplementStudentCount())
const participationRate = computed(() => {
  if (!totalStudents.value) return 0
  const matchedOrActive = Math.max(0, totalStudents.value - unmatchedCount.value + 2)
  return Math.min(100, Math.round((matchedOrActive / totalStudents.value) * 100))
})
const unfilledProjectsCount = computed(
  () =>
    appStore.projects.filter(
      (p) => roomState(p) === '报名中' && Number(p.committed) < Number(p.quota),
    ).length,
)

const kpiCards = computed(() => [
  { label: '学生总数', value: totalStudents.value, icon: 'users', tone: 'teal' },
  { label: '项目总数', value: totalProjects.value, icon: 'layers', tone: 'blue' },
  { label: '投递总数', value: totalApplications.value, icon: 'file', tone: 'amber' },
  { label: '学生参与率', value: `${participationRate.value}%`, icon: 'chart', tone: 'green' },
  { label: '未匹配学生', value: unmatchedCount.value, icon: 'user', tone: 'amber' },
  { label: '未招满项目', value: unfilledProjectsCount.value, icon: 'compass', tone: 'teal' },
])

const teamHeat = computed(() => {
  const map = new Map()
  appStore.projects.forEach((p) => {
    const key = p.team_name || '招募团队'
    map.set(key, (map.get(key) || 0) + (Number(p.application_count) || 0))
  })
  return Array.from(map.entries())
    .map(([team, count]) => ({ team, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
})

const gradeDist = computed(() => {
  const map = new Map()
  appStore.adminStudents.forEach((s) => {
    const key = s.grade || '未填'
    map.set(key, (map.get(key) || 0) + 1)
  })
  return Array.from(map.entries())
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.key.localeCompare(a.key))
})

const majorDist = computed(() => {
  const map = new Map()
  appStore.adminStudents.forEach((s) => {
    const key = s.major || '未填'
    map.set(key, (map.get(key) || 0) + 1)
  })
  return Array.from(map.entries())
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count)
})

const projectHeat = computed(() => {
  return [...appStore.projects]
    .map((p) => ({
      id: p.id,
      title: p.title,
      type: p.type,
      count: Number(p.application_count) || 0,
    }))
    .sort((a, b) => b.count - a.count)
})

function barWidth(rows, count) {
  const max = Math.max(1, ...rows.map((r) => r.count || 0))
  return `${Math.round(((count || 0) / max) * 100)}%`
}
</script>

<template>
  <section class="admin-dashboard">
    <header class="page-header">
      <div>
        <h1>运行总览</h1>
        <p>实时掌握学院互选参与情况、待办审批进度与补录窗口状态。</p>
      </div>
      <router-link to="/admin/audit" class="btn-secondary">
        <NavIcon name="shield" :size="16" />
        <span>审计记录 →</span>
      </router-link>
    </header>

    <!-- Quick Shortcuts -->
    <div class="shortcuts-grid">
      <router-link to="/admin/change-requests" class="boss-card shortcut-card">
        <div class="shortcut-left">
          <span class="shortcut-icon amber">
            <NavIcon name="file" :size="19" />
          </span>
          <div>
            <strong>变更与延期审批</strong>
            <p>核对项目变更前后差异并执行审批</p>
          </div>
        </div>
        <div class="shortcut-right">
          <span class="status-chip" :class="pendingChangeCount > 0 ? 'warning' : 'neutral'">
            {{ pendingChangeCount > 0 ? `${pendingChangeCount} 项待审批` : '暂无待办' }}
          </span>
          <NavIcon name="chevron" :size="16" />
        </div>
      </router-link>

      <router-link to="/admin/supplement" class="boss-card shortcut-card">
        <div class="shortcut-left">
          <span class="shortcut-icon teal">
            <NavIcon name="layers" :size="19" />
          </span>
          <div>
            <strong>补录窗口管理</strong>
            <p>控制补录池开放时长与公示未匹配列表</p>
          </div>
        </div>
        <div class="shortcut-right">
          <span class="status-chip" :class="windowOpen ? 'success' : 'neutral'">
            {{ windowOpen ? '当前开放' : '当前关闭' }}
          </span>
          <NavIcon name="chevron" :size="16" />
        </div>
      </router-link>
    </div>

    <!-- 6 KPI Cards -->
    <div class="kpi-grid">
      <article v-for="card in kpiCards" :key="card.label" class="boss-card kpi-card">
        <span class="kpi-icon" :class="card.tone">
          <NavIcon :name="card.icon" :size="19" />
        </span>
        <div class="kpi-copy">
          <span class="kpi-label">{{ card.label }}</span>
          <strong class="kpi-value">{{ card.value }}</strong>
        </div>
      </article>
    </div>

    <!-- 2-Column Distributions -->
    <div class="dist-grid">
      <section class="boss-card chart-card">
        <h2>团队冷热分布（按投递人数）</h2>
        <div class="bars-list">
          <div v-for="r in teamHeat" :key="r.team" class="bar-row">
            <span class="bar-label" :title="r.team">{{ r.team }}</span>
            <div class="bar-track">
              <div class="bar-fill" :style="{ width: barWidth(teamHeat, r.count) }"></div>
            </div>
            <span class="bar-val">{{ r.count }}</span>
          </div>
        </div>
      </section>

      <section class="boss-card chart-card">
        <h2>年级分布</h2>
        <div class="bars-list compact">
          <div v-for="r in gradeDist" :key="r.key" class="bar-row">
            <span class="bar-label narrow">{{ r.key }}</span>
            <div class="bar-track">
              <div class="bar-fill" :style="{ width: barWidth(gradeDist, r.count) }"></div>
            </div>
            <span class="bar-val">{{ r.count }}</span>
          </div>
        </div>

        <h2 class="sub-chart-title">专业分布</h2>
        <div class="bars-list compact">
          <div v-for="r in majorDist" :key="r.key" class="bar-row">
            <span class="bar-label" :title="r.key">{{ r.key }}</span>
            <div class="bar-track">
              <div class="bar-fill secondary" :style="{ width: barWidth(majorDist, r.count) }"></div>
            </div>
            <span class="bar-val">{{ r.count }}</span>
          </div>
        </div>
      </section>
    </div>

    <!-- Project Heat Ranking -->
    <section class="boss-card chart-card">
      <h2>项目热度排行</h2>
      <div class="bars-list">
        <div v-for="(r, idx) in projectHeat" :key="r.id" class="bar-row rank-row">
          <span class="rank-badge" :class="{ top: idx < 3 }">{{ idx + 1 }}</span>
          <span class="bar-label wide" :title="r.title">{{ r.title }}</span>
          <span class="status-chip teal type-chip">{{ r.type }}</span>
          <div class="bar-track">
            <div class="bar-fill" :style="{ width: barWidth(projectHeat, r.count) }"></div>
          </div>
          <span class="bar-val">{{ r.count }} 人</span>
        </div>
      </div>
    </section>
  </section>
</template>

<style scoped>
.admin-dashboard {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.shortcuts-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.shortcut-card {
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.shortcut-card:hover {
  border-color: var(--brand-border);
  box-shadow: 0 6px 18px rgba(0, 190, 189, 0.1);
}

.shortcut-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.shortcut-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.shortcut-icon.amber {
  background-color: var(--warning-soft);
  color: #d97706;
}

.shortcut-icon.teal {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.shortcut-left strong {
  display: block;
  font-size: 14.5px;
  color: var(--text-primary);
}

.shortcut-left p {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--text-muted);
}

.shortcut-right {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.kpi-card {
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.kpi-icon {
  width: 42px;
  height: 42px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-icon.teal {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.kpi-icon.blue {
  background-color: #eef4ff;
  color: #2f80ed;
}

.kpi-icon.amber {
  background-color: var(--warning-soft);
  color: #d97706;
}

.kpi-icon.green {
  background-color: var(--success-soft);
  color: #059669;
}

.kpi-copy {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.kpi-label {
  font-size: 12.5px;
  color: var(--text-muted);
}

.kpi-value {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.15;
}

.dist-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.chart-card {
  padding: 20px 24px;
}

.chart-card h2 {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
}

.sub-chart-title {
  margin-top: 22px !important;
}

.bars-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bars-list.compact {
  gap: 10px;
}

.bar-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bar-label {
  width: 140px;
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 0;
}

.bar-label.narrow {
  width: 72px;
}

.bar-label.wide {
  width: 230px;
  color: var(--text-primary);
  font-weight: 500;
}

.bar-track {
  flex: 1;
  height: 10px;
  border-radius: 999px;
  background-color: #f1f5f9;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #00d2d0, #00a6a7);
  transition: width 0.3s ease;
}

.bar-fill.secondary {
  background: linear-gradient(90deg, #60a5fa, #3b82f6);
}

.bar-val {
  min-width: 36px;
  text-align: right;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.rank-badge {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background-color: #f3f4f6;
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rank-badge.top {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.type-chip {
  flex-shrink: 0;
}

@media (max-width: 960px) {
  .shortcuts-grid,
  .dist-grid {
    grid-template-columns: 1fr;
  }

  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }

  .bar-label.wide {
    width: 130px;
  }
}
</style>
