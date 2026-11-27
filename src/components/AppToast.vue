<script setup>
import { appStore } from '../stores/appStore'
</script>

<template>
  <Transition name="toast-fade">
    <div
      v-if="appStore.toast.show"
      class="app-toast"
      :class="appStore.toast.type"
      role="status"
      aria-live="polite"
    >
      <span class="toast-dot" aria-hidden="true"></span>
      <span>{{ appStore.toast.message }}</span>
    </div>
  </Transition>
</template>

<style scoped>
.app-toast {
  position: fixed;
  top: 72px;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgba(32, 35, 41, 0.94);
  color: #ffffff;
  font-size: 13px;
  font-weight: 500;
  padding: 10px 18px;
  border-radius: 999px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.2);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  z-index: 200;
  pointer-events: none;
  max-width: 90vw;
}

.toast-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--brand);
  flex-shrink: 0;
}

.app-toast.success .toast-dot {
  background-color: #34d399;
}

.app-toast.error .toast-dot {
  background-color: #fe574a;
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -8px);
}
</style>
