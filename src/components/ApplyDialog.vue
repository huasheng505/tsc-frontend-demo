<script setup>
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { appStore, closeApplyDialog, submitApplyDialog } from '../stores/appStore'
import NavIcon from './NavIcon.vue'

const dialogState = computed(() => appStore.applyDialog)

watch(
  () => dialogState.value.show,
  (show) => {
    document.body.style.overflow = show ? 'hidden' : ''
  },
)

function handleKeydown(event) {
  if (event.key === 'Escape' && dialogState.value.show) {
    closeApplyDialog()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <Transition name="dialog-fade">
    <div
      v-if="dialogState.show"
      class="dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-dialog-title"
      @click.self="closeApplyDialog"
    >
      <form class="dialog-panel" @submit.prevent="submitApplyDialog">
        <header class="dialog-head">
          <div>
            <h2 id="apply-dialog-title">投递项目</h2>
            <p class="dialog-project-name">
              {{ dialogState.project?.title || '演示科研项目' }}
            </p>
          </div>
          <button
            type="button"
            class="close-btn"
            aria-label="关闭"
            :disabled="dialogState.busy"
            @click="closeApplyDialog"
          >
            <NavIcon name="close" :size="18" />
          </button>
        </header>

        <div class="dialog-body">
          <label class="field-label" for="apply-order-input">志愿顺序</label>
          <input
            id="apply-order-input"
            v-model.number="dialogState.order"
            type="number"
            min="1"
            max="99"
            class="field-input"
            autofocus
          />
          <p class="field-hint">1–99 的整数，数字越小表示志愿越优先。</p>
          <p v-if="dialogState.error" class="field-error" role="alert">
            {{ dialogState.error }}
          </p>
        </div>

        <footer class="dialog-actions">
          <button
            type="button"
            class="btn-ghost"
            :disabled="dialogState.busy"
            @click="closeApplyDialog"
          >
            取消
          </button>
          <button type="submit" class="btn-primary" :disabled="dialogState.busy">
            {{ dialogState.busy ? '提交中…' : '确认投递' }}
          </button>
        </footer>
      </form>
    </div>
  </Transition>
</template>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(17, 24, 39, 0.52);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 150;
}

.dialog-panel {
  width: 100%;
  max-width: 440px;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
  overflow: hidden;
}

.dialog-head {
  padding: 20px 24px 16px;
  border-bottom: 1px solid var(--border-light);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.dialog-head h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.dialog-project-name {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--brand-dark);
  font-weight: 500;
}

.close-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  color: var(--text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.close-btn:hover {
  background-color: #f3f4f6;
  color: var(--text-primary);
}

.dialog-body {
  padding: 20px 24px;
}

.field-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.field-hint {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--text-muted);
}

.field-error {
  margin: 10px 0 0;
  font-size: 13px;
  color: var(--danger);
}

.dialog-actions {
  padding: 14px 24px 20px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.18s ease;
}

.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}
</style>
