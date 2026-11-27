<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: '',
  },
  options: {
    type: Array,
    required: true,
  },
  prefix: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '请选择',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  variant: {
    type: String,
    default: 'input', // 'input' | 'pill'
  },
})

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(false)
const rootRef = ref(null)

const selectedOption = computed(() => {
  return props.options.find((opt) => opt.value === props.modelValue) || null
})

const hasActiveSelection = computed(() => {
  return props.modelValue !== '' && props.modelValue !== null && props.modelValue !== undefined
})

const pillDisplayLabel = computed(() => {
  if (hasActiveSelection.value && selectedOption.value) {
    return selectedOption.value.label
  }
  return props.placeholder
})

function toggleOpen() {
  if (props.disabled) return
  isOpen.value = !isOpen.value
}

function selectOption(opt) {
  emit('update:modelValue', opt.value)
  isOpen.value = false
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
    class="boss-select"
    :class="[
      `variant-${variant}`,
      { open: isOpen, disabled, 'has-value': hasActiveSelection },
    ]"
  >
    <button
      type="button"
      class="select-trigger"
      :aria-expanded="isOpen"
      :disabled="disabled"
      @click="toggleOpen"
    >
      <template v-if="variant === 'pill'">
        <span class="pill-text">{{ pillDisplayLabel }}</span>
        <svg
          class="pill-caret"
          viewBox="0 0 12 12"
          width="11"
          height="11"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 4.5L6 7.5L9 4.5"
            stroke="currentColor"
            stroke-width="1.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </template>

      <template v-else>
        <template v-if="prefix">
          <span class="select-prefix">{{ prefix }}</span>
          <span class="prefix-divider" aria-hidden="true"></span>
        </template>

        <span class="select-value" :class="{ placeholder: !selectedOption }">
          <template v-if="selectedOption">
            <span>{{ selectedOption.label }}</span>
            <span v-if="selectedOption.desc" class="selected-desc">
              （{{ selectedOption.desc }}）
            </span>
          </template>
          <template v-else>{{ placeholder }}</template>
        </span>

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
      </template>
    </button>

    <Transition name="boss-drop">
      <div v-if="isOpen" class="select-menu" role="listbox">
        <button
          v-for="opt in options"
          :key="String(opt.value)"
          type="button"
          class="select-option"
          :class="{ selected: opt.value === modelValue }"
          role="option"
          :aria-selected="opt.value === modelValue"
          @click="selectOption(opt)"
        >
          <span class="option-text">
            <span class="option-label">{{ opt.label }}</span>
            <span v-if="opt.desc" class="option-desc">{{ opt.desc }}</span>
          </span>

          <svg
            v-if="opt.value === modelValue"
            class="option-check"
            viewBox="0 0 16 16"
            width="15"
            height="15"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.5 8.5L6.5 11.5L12.5 5"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.boss-select {
  position: relative;
}

.boss-select.variant-input {
  width: 100%;
}

.boss-select.variant-pill {
  width: auto;
  display: inline-block;
}

/* Input Variant Trigger */
.variant-input .select-trigger {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid #e3e7ed;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  text-align: left;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.variant-input .select-trigger:hover:not(:disabled) {
  border-color: #9ee3e2;
}

.variant-input.open .select-trigger,
.variant-input .select-trigger:focus-visible {
  outline: none;
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(0, 190, 189, 0.12);
}

/* Pill Variant Trigger */
.variant-pill .select-trigger {
  height: 34px;
  padding: 0 12px;
  border-radius: 8px;
  background-color: #ffffff;
  color: #333333;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  border: 1px solid transparent;
  transition: color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}

.variant-pill .select-trigger:hover:not(:disabled) {
  color: var(--brand-dark);
  box-shadow: 0 2px 8px rgba(0, 190, 189, 0.12);
}

.variant-pill.open .select-trigger,
.variant-pill.has-value .select-trigger {
  color: var(--brand-dark);
  font-weight: 500;
  border-color: #cdeeed;
}

.pill-caret {
  color: #9ca3af;
  transition: transform 0.18s ease, color 0.18s ease;
}

.variant-pill.open .pill-caret,
.variant-pill.has-value .pill-caret {
  color: var(--brand-dark);
}

.variant-pill.open .pill-caret {
  transform: rotate(180deg);
}

.boss-select.disabled .select-trigger {
  opacity: 0.6;
  cursor: not-allowed;
}

.select-prefix {
  width: 58px;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.prefix-divider {
  width: 1px;
  height: 16px;
  background-color: #e5e7eb;
  margin-right: 12px;
  flex-shrink: 0;
}

.select-value {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.select-value.placeholder {
  font-weight: 400;
  color: #b0b7c3;
}

.selected-desc {
  font-size: 12px;
  font-weight: 400;
  color: #8c96a4;
}

.select-chevron {
  margin-left: 8px;
  flex-shrink: 0;
  color: #9ca3af;
  transition: transform 0.18s ease, color 0.18s ease;
}

.boss-select.open .select-chevron {
  transform: rotate(180deg);
  color: var(--brand-dark);
}

.select-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  z-index: 45;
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

.variant-pill .select-menu {
  right: auto;
  min-width: 168px;
  max-width: calc(100vw - 28px);
}

.select-option {
  width: 100%;
  padding: 9px 12px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  transition: background-color 0.15s ease;
}

.select-option:hover {
  background-color: #f3fafa;
}

.select-option.selected {
  background-color: var(--brand-soft);
}

.option-text {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.option-label {
  font-size: 13.5px;
  color: var(--text-primary);
  transition: color 0.15s ease;
}

.select-option:hover .option-label {
  color: var(--brand-dark);
}

.select-option.selected .option-label {
  color: var(--brand-dark);
  font-weight: 600;
}

.option-desc {
  font-size: 12px;
  color: #8c96a4;
}

.option-check {
  flex-shrink: 0;
  color: var(--brand-dark);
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
