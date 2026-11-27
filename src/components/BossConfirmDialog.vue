<script setup>
import { onBeforeUnmount, onMounted, watch } from 'vue'
import NavIcon from './NavIcon.vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '确认操作',
  },
  message: {
    type: String,
    default: '',
  },
  confirmText: {
    type: String,
    default: '确认',
  },
  cancelText: {
    type: String,
    default: '取消',
  },
  danger: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['confirm', 'cancel'])

watch(
  () => props.show,
  (show) => {
    document.body.style.overflow = show ? 'hidden' : ''
  },
)

function handleKeydown(event) {
  if (event.key === 'Escape' && props.show) {
    emit('cancel')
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
      v-if="show"
      class="confirm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      @click.self="emit('cancel')"
    >
      <div class="confirm-panel">
        <header class="confirm-head">
          <h2 id="confirm-dialog-title">{{ title }}</h2>
          <button
            type="button"
            class="close-btn"
            aria-label="关闭"
            @click="emit('cancel')"
          >
            <NavIcon name="close" :size="18" />
          </button>
        </header>

        <p class="confirm-message">{{ message }}</p>

        <footer class="confirm-actions">
          <button type="button" class="btn-ghost" @click="emit('cancel')">
            {{ cancelText }}
          </button>
          <button
            type="button"
            :class="danger ? 'btn-danger' : 'btn-primary'"
            @click="emit('confirm')"
          >
            {{ confirmText }}
          </button>
        </footer>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.confirm-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(17, 24, 39, 0.52);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 160;
}

.confirm-panel {
  width: 100%;
  max-width: 420px;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
  overflow: hidden;
}

.confirm-head {
  padding: 18px 22px 14px;
  border-bottom: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.confirm-head h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--text-primary);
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

.confirm-message {
  margin: 0;
  padding: 20px 22px;
  font-size: 14px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.confirm-actions {
  padding: 0 22px 20px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-danger {
  height: 38px;
  padding: 0 20px;
  border-radius: 8px;
  background-color: var(--danger);
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.16s ease;
}

.btn-danger:hover {
  opacity: 0.9;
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
