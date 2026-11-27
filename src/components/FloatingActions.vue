<script setup>
import { showToast } from '../stores/appStore'
</script>

<template>
  <div class="floating-actions">
    <button
      type="button"
      class="mid-badge"
      title="平台小助手"
      aria-label="平台小助手"
      @click="showToast('互选平台小助手：可点击右上角快速切换体验角色')"
    >
      <svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true">
        <defs>
          <linearGradient id="assistantGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ff869a" />
            <stop offset="100%" stop-color="#e85d75" />
          </linearGradient>
        </defs>
        <circle cx="18" cy="18" r="16" fill="url(#assistantGrad)" />
        <path
          d="M12 19C12 15.69 14.69 13 18 13C21.31 13 24 15.69 24 19V22.5C24 23.33 23.33 24 22.5 24H13.5C12.67 24 12 23.33 12 22.5V19Z"
          fill="#ffffff"
          opacity="0.92"
        />
        <circle cx="15.8" cy="18.2" r="1.1" fill="#e85d75" />
        <circle cx="20.2" cy="18.2" r="1.1" fill="#e85d75" />
      </svg>
    </button>

    <div class="bottom-stack">
      <button
        type="button"
        class="utility-btn"
        title="互选说明"
        aria-label="互选说明"
        @click="showToast('计算机学院互选平台：当前处于纯前端本地演示模式')"
      >
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M7.6 7.4C7.9 6.2 8.85 5.5 10.1 5.5C11.55 5.5 12.5 6.35 12.5 7.55C12.5 8.55 11.85 9.15 10.85 9.65C10.15 10 9.9 10.45 9.9 11.2V11.6"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          />
          <circle cx="9.9" cy="14.2" r="1" fill="currentColor" />
        </svg>
      </button>

      <button
        type="button"
        class="utility-btn"
        title="意见反馈"
        aria-label="意见反馈"
        @click="showToast('前端重构第 1 步体验反馈已记录')"
      >
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none" aria-hidden="true">
          <rect x="4.5" y="3.5" width="11" height="13" rx="2" stroke="currentColor" stroke-width="1.5" />
          <path
            d="M7.5 7.5H12.5M7.5 10.5H12.5M7.5 13.5H10.5"
            stroke="currentColor"
            stroke-width="1.4"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.mid-badge {
  position: fixed;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #ffffff;
  box-shadow: 0 4px 14px rgba(232, 93, 117, 0.25);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  z-index: 40;
  transition: transform 0.18s ease;
}

.mid-badge:hover {
  transform: translateY(-50%) scale(1.06);
}

.bottom-stack {
  position: fixed;
  right: 22px;
  bottom: 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 40;
}

.utility-btn {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background-color: #ffffff;
  color: #8c95a3;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 0.18s ease, transform 0.18s ease;
}

.utility-btn:hover {
  color: var(--brand-dark);
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .floating-actions {
    display: none;
  }
}
</style>
