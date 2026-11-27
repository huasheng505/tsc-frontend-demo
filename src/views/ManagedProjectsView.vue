<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { appStore } from '../stores/appStore'
import NavIcon from '../components/NavIcon.vue'

const router = useRouter()
const managedList = computed(() => appStore.managedProjects)

function openDetail(project) {
  if (appStore.user?.role === 'recruiter') {
    router.push(`/recruiter/project/${project.project_id}`)
  } else {
    router.push(`/student/project/${project.project_id}`)
  }
}
</script>

<template>
  <section class="managed-page">
    <header class="page-header">
      <div>
        <h1>我负责的项目</h1>
        <p>查看由教师指派你担任项目负责人的课题与竞赛团队。</p>
      </div>
    </header>

    <div class="notice-banner">
      <NavIcon name="shield" :size="17" />
      <span>
        权限说明：作为项目负责人，你仅可查看本项目投递学生的简历信息，不能执行面试、录取、拒绝或补录邀约操作。
      </span>
    </div>

    <div v-if="managedList.length === 0" class="boss-card empty-card">
      <div class="empty-icon">
        <NavIcon name="users" :size="26" />
      </div>
      <h2>暂无负责的项目</h2>
      <p>当指导教师将你添加为项目负责人后，相关项目将展示在这里。</p>
    </div>

    <div v-else class="managed-grid">
      <article v-for="p in managedList" :key="p.id" class="boss-card managed-card">
        <div class="card-head">
          <span class="status-chip teal">{{ p.type }}</span>
          <span class="status-chip" :class="p.status === 'open' ? 'success' : 'neutral'">
            {{ p.status === 'open' ? '报名中' : '已停止' }}
          </span>
        </div>

        <h2 class="managed-title">{{ p.title }}</h2>

        <div class="managed-meta">
          <span>发布教师：<strong>{{ p.recruiter_name }}</strong></span>
          <span>所属团队：<strong>{{ p.team_name }}</strong></span>
          <span>已录取名额：<strong>{{ p.committed }} / {{ p.quota }}</strong></span>
          <span>投递人数：<strong>{{ p.application_count }} 人</strong></span>
        </div>

        <footer class="card-footer">
          <button type="button" class="btn-primary btn-sm" @click="openDetail(p)">
            查看投递学生 →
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
  display: flex;
  align-items: center;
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

.managed-card:hover {
  border-color: var(--brand-border);
  box-shadow: 0 6px 20px rgba(0, 190, 189, 0.1);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.managed-title {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary);
}

.managed-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;
  padding: 12px 14px;
  border-radius: 8px;
  background-color: #f8fafb;
  font-size: 13px;
  color: var(--text-secondary);
}

.managed-meta strong {
  color: var(--text-primary);
  font-weight: 500;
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
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--text-muted);
}

@media (max-width: 780px) {
  .managed-grid {
    grid-template-columns: 1fr;
  }
}
</style>
