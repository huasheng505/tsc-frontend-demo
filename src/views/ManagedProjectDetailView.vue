<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { appStore } from '../stores/appStore'
import NavIcon from '../components/NavIcon.vue'

const route = useRoute()
const projectId = computed(() => Number(route.params.id))

const project = computed(
  () => appStore.projects.find((p) => p.id === projectId.value) || null,
)

const applicants = computed(() => {
  return appStore.projectApplicants[projectId.value] || []
})

function statusLabel(status) {
  return appStore.constants.APPLICATION_STATUS[status] || status || '-'
}
</script>

<template>
  <section class="managed-detail-page">
    <div class="back-bar">
      <router-link to="/student/managed" class="back-link">
        ← 返回负责的项目
      </router-link>
    </div>

    <div class="boss-card project-summary">
      <div class="summary-top">
        <div>
          <h1>{{ project ? project.title : `项目 #${projectId}` }}</h1>
          <p v-if="project" class="summary-meta">
            名额：<strong>{{ project.committed }}/{{ project.quota }}</strong>
            <span>·</span>
            绩点要求：<strong>{{ project.gpa_req }}</strong>
            <span>·</span>
            四六级：<strong>{{ project.cet_req }}</strong>
          </p>
        </div>
        <span class="status-chip teal">负责人只读视图</span>
      </div>
    </div>

    <div v-if="applicants.length === 0" class="boss-card empty-card">
      <div class="empty-icon">
        <NavIcon name="users" :size="26" />
      </div>
      <h2>还没有学生投递该项目</h2>
      <p>有学生提交投递后，你将可以在此查看其简历画像。</p>
    </div>

    <div v-else class="candidate-list">
      <article
        v-for="cand in applicants"
        :key="cand.application_id"
        class="boss-card candidate-card"
      >
        <header class="cand-header">
          <div class="cand-identity">
            <span class="cand-avatar" aria-hidden="true">
              {{ cand.name.slice(0, 1) }}
            </span>
            <div>
              <h2>
                {{ cand.name }}
                <span class="cand-number">{{ cand.number }}</span>
              </h2>
              <div class="cand-sub">
                {{ cand.major || '未填专业' }} · {{ cand.grade || '未填年级' }} · 志愿顺序 {{ cand.preference_order }}
              </div>
            </div>
          </div>

          <div class="cand-chips">
            <span class="status-chip success">绩点：{{ cand.gpa_rank || '未填' }}</span>
            <span class="status-chip warning">四六级：{{ cand.cet_level || '未填' }}</span>
            <span class="status-chip teal">{{ statusLabel(cand.application_status) }}</span>
          </div>
        </header>

        <div class="cand-tags">
          <span v-for="skill in cand.skills" :key="`s-${skill}`" class="tag-pill skill">
            技能 · {{ skill }}
          </span>
          <span v-for="interest in cand.interests" :key="`i-${interest}`" class="tag-pill">
            兴趣 · {{ interest }}
          </span>
        </div>

        <div class="cand-statements">
          <p><strong>加入原因：</strong>{{ cand.join_reason || '未填写' }}</p>
          <p><strong>期待收获：</strong>{{ cand.expected_gain || '未填写' }}</p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.back-bar {
  margin-bottom: 14px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-secondary);
  padding: 6px 12px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.85);
  border: 1px solid var(--border-light);
  transition: color 0.16s ease, border-color 0.16s ease;
}

.back-link:hover {
  color: var(--brand-dark);
  border-color: var(--brand-border);
}

.project-summary {
  padding: 20px 24px;
  margin-bottom: 16px;
}

.summary-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.summary-top h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.summary-meta {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.summary-meta strong {
  color: var(--text-primary);
}

.candidate-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.candidate-card {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.cand-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.cand-identity {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cand-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #00bebd, #009293);
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cand-identity h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.cand-number {
  margin-left: 6px;
  font-size: 12.5px;
  font-weight: 400;
  color: var(--text-muted);
}

.cand-sub {
  margin-top: 3px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.cand-chips {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.cand-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-pill {
  font-size: 12px;
  padding: 3px 9px;
  border-radius: 6px;
  background-color: #f4f5f7;
  color: var(--text-secondary);
}

.tag-pill.skill {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.cand-statements {
  padding: 12px 14px;
  border-radius: 8px;
  background-color: #f8fafb;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cand-statements p {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: #4b5563;
}

.cand-statements strong {
  color: var(--text-primary);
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
</style>
