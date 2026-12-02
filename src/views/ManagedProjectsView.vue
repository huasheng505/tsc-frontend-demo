<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  appStore,
  formatDateDeadline,
  getMyManagedProjects,
  getMyOwnerRole,
  getProjectPhaseInfo,
  getProjectSupplementPool,
  isOfficialProject,
} from '../stores/appStore'
import NavIcon from '../components/NavIcon.vue'

const router = useRouter()
const managedList = computed(() => getMyManagedProjects())

function phaseInfo(project) {
  return getProjectPhaseInfo(project)
}

function phaseTone(project) {
  const phase = phaseInfo(project).phase
  if (phase === 'supplement') return 'warning'
  if (phase === 'recruiting') return 'success'
  return 'neutral'
}

function supplementCount(projectId) {
  return getProjectSupplementPool(projectId).length
}

function applicantCount(projectId) {
  return (appStore.projectApplicants[projectId] || []).length
}

function openDetail(project) {
  router.push(`/managed/${project.id}`)
}
</script>

<template>
  <section class="managed-page">
    <header class="page-header">
      <div>
        <h1>我负责的项目</h1>
        <p>所有第一责任人与第二责任人均拥有项目完整管理权限；进入 5 日补录期的项目会自动置顶。</p>
      </div>
      <router-link to="/publish" class="btn-primary">
        <NavIcon name="plus" :size="16" />
        <span>发布新项目</span>
      </router-link>
    </header>

    <div class="notice-banner">
      <NavIcon name="shield" :size="17" />
      <span>
        责任人权限说明：教师作为<strong>第一责任人</strong>的项目为学校认证的「官方项目」；学生发布时可先为「非官方项目」，并在招募截止前于项目详情内随时补绑教师工号。第一与第二责任人均具备审核、面试、通过选拔、补录邀约与指派成员的全部权限。
      </span>
    </div>

    <div v-if="managedList.length === 0" class="boss-card empty-card">
      <div class="empty-icon">
        <NavIcon name="users" :size="26" />
      </div>
      <h2>暂无负责的项目</h2>
      <p>您可以前往「项目招募」发布新项目，或请已有项目的责任人将您的学号/工号添加为第二责任人。</p>
      <router-link to="/publish" class="btn-primary empty-cta">
        前往发布项目
      </router-link>
    </div>

    <div v-else class="managed-grid">
      <article
        v-for="p in managedList"
        :key="p.id"
        class="boss-card managed-card"
        :class="{ pinned: phaseInfo(p).phase === 'supplement' }"
      >
        <div class="card-head">
          <div class="badge-group">
            <span class="status-chip teal">{{ p.type }}</span>
            <span
              class="status-chip"
              :class="isOfficialProject(p) ? 'success' : 'neutral'"
            >
              {{ isOfficialProject(p) ? '官方项目' : '非官方项目' }}
            </span>
            <span class="status-chip teal">
              {{ getMyOwnerRole(p) }}
            </span>
          </div>

          <span class="status-chip" :class="phaseTone(p)">
            {{
              phaseInfo(p).phase === 'supplement'
                ? `补录置顶 · 剩 ${phaseInfo(p).supplementDaysLeft} 天`
                : phaseInfo(p).label
            }}
          </span>
        </div>

        <h2 class="managed-title">
          <router-link :to="`/managed/${p.id}`">{{ p.title }}</router-link>
        </h2>

        <div class="managed-meta">
          <span>
            第一责任人：
            <strong>
              {{ p.first_owner ? `${p.first_owner.name}（${p.first_owner.number}）` : '暂未绑定（非官方）' }}
            </strong>
          </span>
          <span>所属团队：<strong>{{ p.team_name }}</strong></span>
          <span>已录取名额：<strong>{{ p.committed }} / {{ p.quota }}</strong></span>
          <span>
            投递人数：<strong>{{ applicantCount(p.id) || p.application_count || 0 }} 人</strong>
            <template v-if="supplementCount(p.id) > 0">
              （补录名单 <strong class="warn-num">{{ supplementCount(p.id) }}</strong> 人）
            </template>
          </span>
          <span>招募截止：<strong>{{ formatDateDeadline(p.deadline) }}</strong></span>
          <span>第二责任人：<strong>{{ (p.second_owners || []).length }} 人</strong></span>
        </div>

        <footer class="card-footer">
          <button type="button" class="btn-primary btn-sm" @click="openDetail(p)">
            进入项目管理 →
          </button>
        </footer>
      </article>
    </div>
  </section>
</template>

<style scoped>
.notice-banner {
  margin-bottom: 18px;
  padding: 12px 16px;
  border-radius: 10px;
  background-color: #eefafa;
  border: 1px solid #cceeee;
  color: #0b6e6f;
  font-size: 13px;
  line-height: 1.6;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.managed-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.managed-card {
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.managed-card.pinned {
  border-color: #f59e0b;
  box-shadow: 0 6px 22px rgba(245, 158, 11, 0.12);
}

.managed-card:hover {
  border-color: var(--brand-border);
  box-shadow: 0 6px 20px rgba(0, 190, 189, 0.1);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.badge-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.managed-title {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
}

.managed-title a:hover {
  color: var(--brand-dark);
}

.managed-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;
  padding: 12px 14px;
  border-radius: 8px;
  background-color: #f8fafb;
  font-size: 12.8px;
  color: var(--text-secondary);
}

.managed-meta strong {
  color: var(--text-primary);
  font-weight: 500;
}

.warn-num {
  color: #d97706 !important;
  font-weight: 600 !important;
}

.card-footer {
  margin-top: auto;
  display: flex;
  justify-content: flex-end;
}

.empty-card {
  padding: 56px 24px;
  text-align: center;
}

.empty-icon {
  width: 54px;
  height: 54px;
  margin: 0 auto 14px;
  border-radius: 50%;
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.empty-card h2 {
  margin: 0;
  font-size: 17px;
  color: var(--text-primary);
}

.empty-card p {
  margin: 8px 0 18px;
  font-size: 13px;
  color: var(--text-muted);
}

.empty-cta {
  padding: 0 22px;
  height: 38px;
}

@media (max-width: 780px) {
  .managed-grid {
    grid-template-columns: 1fr;
  }

  .managed-meta {
    grid-template-columns: 1fr;
  }
}
</style>
