<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  options: {
    type: Array,
    required: true,
  },
  placeholder: {
    type: String,
    default: '不限',
  },
  unrestrictedLabel: {
    type: String,
    default: '不限',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(false)
const rootRef = ref(null)

const selectedValues = computed(() =>
  Array.isArray(props.modelValue) ? props.modelValue : [],
)

const isUnrestricted = computed(() => selectedValues.value.length === 0)

function toggleOpen() {
  if (props.disabled) return
  isOpen.value = !isOpen.value
}

function selectUnrestricted() {
  emit('update:modelValue', [])
  isOpen.value = false
}

function toggleOption(value) {
  const current = [...selectedValues.value]
  const idx = current.indexOf(value)
  if (idx >= 0) {
    current.splice(idx, 1)
  } else {
    current.push(value)
  }
  emit('update:modelValue', current)
}

function removeValue(value) {
  if (props.disabled) return
  emit(
    'update:modelValue',
    selectedValues.value.filter((v) => v !== value),
  )
}

function findDesc(value) {
  return props.options.find((o) => o.value === value)?.desc || ''
}

function handleClickOutside(event) {
  if (rootRef.value && !rootRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', handleClickOutside, true)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleClickOutside, true)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div
    ref="rootRef"
    class="boss-multi-select"
    :class="{ open: isOpen, disabled, 'has-value': !isUnrestricted }"
  >
    <button
      type="button"
      class="select-trigger"
      :aria-expanded="isOpen"
      :disabled="disabled"
      @click="toggleOpen"
    >
      <div class="trigger-content">
        <span v-if="isUnrestricted" class="unrestricted-text">
          {{ unrestrictedLabel || placeholder }}
        </span>

        <div v-else class="chips-wrap">
          <span v-for="val in selectedValues" :key="val" class="selected-chip">
            <span>{{ val }}</span>
            <small v-if="findDesc(val)" class="chip-desc">({{ findDesc(val) }})</small>
            <button
              type="button"
              class="chip-remove"
              :aria-label="`移除 ${val}`"
              @click.stop="removeValue(val)"
            >
              ×
            </button>
          </span>
        </div>
      </div>

      <svg
        class="select-chevron"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 6L8 10L12 6"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <Transition name="boss-drop">
      <div v-if="isOpen" class="select-menu" role="listbox" aria-multiselectable="true">
        <button
          type="button"
          class="select-option exclusive"
          :class="{ selected: isUnrestricted }"
          role="option"
          :aria-selected="isUnrestricted"
          @click="selectUnrestricted"
        >
          <span class="option-left">
            <span class="check-box" :class="{ checked: isUnrestricted }" aria-hidden="true"></span>
            <span class="option-label">不限（所有年级均可报名）</span>
          </span>
        </button>

        <hr class="menu-divider" />

        <button
          v-for="opt in options"
          :key="opt.value"
          type="button"
          class="select-option"
          :class="{ selected: selectedValues.includes(opt.value) }"
          role="option"
          :aria-selected="selectedValues.includes(opt.value)"
          @click="toggleOption(opt.value)"
        >
          <span class="option-left">
            <span
              class="check-box"
              :class="{ checked: selectedValues.includes(opt.value) }"
              aria-hidden="true"
            ></span>
            <span class="option-label">{{ opt.label }}</span>
            <span v-if="opt.desc" class="option-desc">{{ opt.desc }}</span>
          </span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.boss-multi-select {
  position: relative;
  width: 100%;
}

.select-trigger {
  width: 100%;
  min-height: 44px;
  padding: 6px 14px;
  border-radius: 10px;
  border: 1px solid #e3e7ed;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.select-trigger:hover:not(:disabled) {
  border-color: #9ee3e2;
}

.boss-multi-select.open .select-trigger,
.select-trigger:focus-visible {
  outline: none;
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(0, 190, 189, 0.12);
}

.boss-multi-select.disabled .select-trigger {
  opacity: 0.6;
  cursor: not-allowed;
}

.trigger-content {
  flex: 1;
  min-width: 0;
}

.unrestricted-text {
  font-size: 14px;
  color: var(--text-primary);
}

.chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.selected-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 6px;
  background-color: var(--brand-soft);
  border: 1px solid #cceeee;
  color: var(--brand-dark);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.3;
}

.chip-desc {
  font-size: 11px;
  opacity: 0.85;
}

.chip-remove {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  color: var(--brand-dark);
  font-size: 13px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.chip-remove:hover {
  background-color: var(--brand);
  color: #ffffff;
}

.select-chevron {
  flex-shrink: 0;
  color: #9ca3af;
  transition: transform 0.18s ease, color 0.18s ease;
}

.boss-multi-select.open .select-chevron {
  transform: rotate(180deg);
  color: var(--brand-dark);
}

.select-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  z-index: 60;
  background-color: #ffffff;
  border-radius: 12px;
  padding: 6px;
  border: 1px solid #e5eff0;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 280px;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.menu-divider {
  border: none;
  border-top: 1px solid #eef2f5;
  margin: 4px 6px;
}

.select-option {
  width: 100%;
  padding: 9px 10px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-align: left;
  transition: background-color 0.15s ease;
}

.select-option:hover {
  background-color: #f3fafa;
}

.select-option.selected {
  background-color: var(--brand-soft);
}

.option-left {
  display: flex;
  align-items: center;
  gap: 9px;
}

.check-box {
  width: 16px;
  height: 16px;
  border-radius: 5px;
  border: 1.5px solid #cbd5e1;
  background-color: #ffffff;
  flex-shrink: 0;
  position: relative;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.check-box.checked {
  border-color: var(--brand);
  background-color: var(--brand);
}

.check-box.checked::after {
  content: '';
  position: absolute;
  left: 4.5px;
  top: 1.5px;
  width: 4.5px;
  height: 8px;
  border: solid #ffffff;
  border-width: 0 1.8px 1.8px 0;
  transform: rotate(45deg);
}

.option-label {
  font-size: 13.5px;
  color: var(--text-primary);
}

.select-option.selected .option-label {
  color: var(--brand-dark);
  font-weight: 600;
}

.option-desc {
  font-size: 12px;
  color: #8c96a4;
}

.boss-drop-enter-active,
.boss-drop-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.boss-drop-enter-from,
.boss-drop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
