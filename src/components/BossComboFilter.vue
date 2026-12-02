<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  presets: {
    type: Array,
    default: () => [],
  },
  placeholder: {
    type: String,
    default: '技能关键词',
  },
})

const emit = defineEmits(['update:modelValue'])

const rootRef = ref(null)
const inputRef = ref(null)
const isOpen = ref(false)
const typingFilter = ref(false)

const trimmedValue = computed(() => String(props.modelValue || '').trim())
const hasValue = computed(() => Boolean(trimmedValue.value))

const isExactPreset = computed(() =>
  (props.presets || []).some(
    (item) => item.toLowerCase() === trimmedValue.value.toLowerCase(),
  ),
)

const filteredPresets = computed(() => {
  const list = Array.isArray(props.presets) ? props.presets : []
  if (!typingFilter.value || !trimmedValue.value) {
    return list
  }
  const kw = trimmedValue.value.toLowerCase()
  return list.filter((tag) => tag.toLowerCase().includes(kw))
})

function openMenu() {
  isOpen.value = true
}

function toggleMenu() {
  if (isOpen.value) {
    isOpen.value = false
    typingFilter.value = false
  } else {
    typingFilter.value = false
    isOpen.value = true
    inputRef.value?.focus()
  }
}

function handleFocus() {
  typingFilter.value = false
  openMenu()
}

function handleInput(event) {
  typingFilter.value = true
  isOpen.value = true
  emit('update:modelValue', event.target.value)
}

function selectPreset(tag) {
  if (trimmedValue.value.toLowerCase() === tag.toLowerCase()) {
    emit('update:modelValue', '')
  } else {
    emit('update:modelValue', tag)
  }
  typingFilter.value = false
  isOpen.value = false
}

function confirmCustom() {
  emit('update:modelValue', trimmedValue.value)
  typingFilter.value = false
  isOpen.value = false
}

function clearValue() {
  emit('update:modelValue', '')
  typingFilter.value = false
  isOpen.value = false
}

function handleClickOutside(event) {
  if (rootRef.value && !rootRef.value.contains(event.target)) {
    isOpen.value = false
    typingFilter.value = false
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && isOpen.value) {
    isOpen.value = false
    typingFilter.value = false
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
    class="boss-combo-filter"
    :class="{ open: isOpen, filled: hasValue }"
  >
    <div class="combo-pill">
      <svg
        class="combo-icon"
        viewBox="0 0 16 16"
        width="13"
        height="13"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5.5 4.5L2.5 8L5.5 11.5M10.5 4.5L13.5 8L10.5 11.5M8.8 3.2L7.2 12.8"
          stroke="currentColor"
          stroke-width="1.3"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>

      <input
        ref="inputRef"
        :value="modelValue"
        type="text"
        class="combo-input"
        :placeholder="placeholder"
        :aria-label="placeholder"
        :aria-expanded="isOpen"
        @focus="handleFocus"
        @input="handleInput"
        @keydown.enter.prevent="confirmCustom"
      />

      <button
        v-if="modelValue"
        type="button"
        class="combo-clear"
        aria-label="清除技能关键词"
        @click.stop="clearValue"
      >
        ×
      </button>

      <button
        type="button"
        class="combo-caret-btn"
        aria-label="展开技能选项"
        @click.stop="toggleMenu"
      >
        <svg
          class="combo-caret"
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
      </button>
    </div>

    <Transition name="boss-drop">
      <div v-if="isOpen" class="combo-menu" role="listbox">
        <button
          v-if="hasValue && !isExactPreset"
          type="button"
          class="custom-use-btn"
          @click="confirmCustom"
        >
          <span>使用关键词「{{ trimmedValue }}」</span>
          <span class="custom-key">回车</span>
        </button>

        <div class="menu-head">
          <span>常用技能</span>
          <button
            v-if="hasValue"
            type="button"
            class="menu-reset-btn"
            @click="clearValue"
          >
            不限
          </button>
        </div>

        <div v-if="filteredPresets.length === 0" class="menu-empty">
          按回车筛选「{{ trimmedValue }}」
        </div>

        <div v-else class="preset-grid">
          <button
            v-for="tag in filteredPresets"
            :key="tag"
            type="button"
            class="preset-pill"
            :class="{ selected: trimmedValue.toLowerCase() === tag.toLowerCase() }"
            :aria-pressed="trimmedValue.toLowerCase() === tag.toLowerCase()"
            @click="selectPreset(tag)"
          >
            {{ tag }}
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.boss-combo-filter {
  position: relative;
  min-width: 200px;
}

.combo-pill {
  height: 34px;
  padding: 0 8px 0 11px;
  border-radius: 8px;
  background-color: #ffffff;
  border: 1px solid transparent;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  display: flex;
  align-items: center;
  gap: 6px;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.combo-pill:hover {
  box-shadow: 0 2px 8px rgba(0, 190, 189, 0.12);
}

.boss-combo-filter.open .combo-pill,
.boss-combo-filter.filled .combo-pill {
  border-color: var(--brand);
  box-shadow: 0 0 0 2px rgba(0, 190, 189, 0.1);
}

.combo-icon {
  color: #9ca3af;
  flex-shrink: 0;
  transition: color 0.16s ease;
}

.boss-combo-filter.open .combo-icon,
.boss-combo-filter.filled .combo-icon {
  color: var(--brand-dark);
}

.combo-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: var(--text-primary);
}

.combo-input::placeholder {
  color: #9ca3af;
}

.combo-clear {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-color: #eef1f4;
  color: #6b7280;
  font-size: 13px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.combo-clear:hover {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.combo-caret-btn {
  width: 20px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #8c95a3;
  flex-shrink: 0;
  border-radius: 4px;
  transition: color 0.16s ease, background-color 0.16s ease;
}

.combo-caret-btn:hover {
  color: var(--brand-dark);
  background-color: #f3f7f7;
}

.combo-caret {
  transition: transform 0.18s ease;
}

.boss-combo-filter.open .combo-caret {
  transform: rotate(180deg);
  color: var(--brand-dark);
}

.combo-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  min-width: 300px;
  max-width: min(360px, calc(100vw - 28px));
  max-height: 290px;
  overflow-y: auto;
  background-color: #ffffff;
  border: 1px solid #e6ebf0;
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
  padding: 10px 12px 12px;
  z-index: 80;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.custom-use-btn {
  width: 100%;
  padding: 7px 10px;
  border-radius: 8px;
  background-color: var(--brand-soft);
  border: 1px dashed var(--brand);
  color: var(--brand-dark);
  font-size: 12.5px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  transition: background-color 0.15s ease;
}

.custom-use-btn:hover {
  background-color: #d8f4f4;
}

.custom-key {
  font-size: 11.5px;
  opacity: 0.85;
  flex-shrink: 0;
}

.menu-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-muted);
}

.menu-reset-btn {
  font-size: 12px;
  font-weight: 500;
  color: var(--brand-dark);
  padding: 2px 6px;
  border-radius: 4px;
}

.menu-reset-btn:hover {
  background-color: var(--brand-soft);
}

.preset-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.preset-pill {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background-color: #f8fafb;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.35;
  transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
}

.preset-pill:hover {
  border-color: var(--brand-border);
  background-color: #f2fbfb;
  color: var(--brand-dark);
}

.preset-pill.selected {
  border-color: var(--brand);
  background-color: var(--brand-soft);
  color: var(--brand-dark);
  font-weight: 600;
}

.menu-empty {
  padding: 10px 6px;
  font-size: 12.5px;
  color: var(--text-muted);
  text-align: center;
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

@media (max-width: 768px) {
  .boss-combo-filter {
    flex: 1;
    min-width: 170px;
  }

  .combo-input {
    font-size: 16px;
  }
}

@media (max-width: 640px) {
  .boss-combo-filter {
    flex: 1 1 100%;
    width: 100%;
    min-width: 0;
  }
}
</style>
