<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { appStore } from '../stores/appStore'
import ProjectDetailCard from '../components/ProjectDetailCard.vue'

const route = useRoute()
const router = useRouter()

const projectId = computed(() => Number(route.params.id))
const project = computed(() => {
  return appStore.projects.find((p) => p.id === projectId.value) || null
})
</script>

<template>
  <section class="opportunity-page">
    <div class="back-bar">
      <router-link to="/student/projects" class="back-link">
        ← 返回探索项目
      </router-link>
    </div>

    <ProjectDetailCard v-if="project" :project="project" standalone />

    <div v-else class="boss-card not-found-card">
      <h2>未找到该项目</h2>
      <p>该项目编号不存在或已被移除，请返回项目列表重新选择。</p>
      <button type="button" class="btn-primary" @click="router.push('/student/projects')">
        返回项目列表
      </button>
    </div>
  </section>
</template>

<style scoped>
.opportunity-page {
  max-width: 920px;
  margin: 0 auto;
}

.back-bar {
  margin-bottom: 14px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-secondary);
  padding: 6px 12px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.8);
  border: 1px solid var(--border-light);
  transition: color 0.16s ease, border-color 0.16s ease, background-color 0.16s ease;
}

.back-link:hover {
  color: var(--brand-dark);
  border-color: var(--brand-border);
  background-color: #ffffff;
}

.not-found-card {
  padding: 48px 24px;
  text-align: center;
}

.not-found-card h2 {
  margin: 0;
  font-size: 18px;
  color: var(--text-primary);
}

.not-found-card p {
  margin: 8px 0 20px;
  font-size: 13px;
  color: var(--text-muted);
}

@media (max-width: 760px) {
  .opportunity-page {
    padding-bottom: 84px;
  }

  .back-bar {
    position: sticky;
    top: 90px;
    z-index: 30;
    background-color: #ffffff;
    border-bottom: 1px solid #eef0f3;
    margin: -16px -14px 12px;
    padding: 10px 14px;
  }

  .back-link {
    background-color: #f4f6f8;
    border-color: transparent;
  }
}
</style>
