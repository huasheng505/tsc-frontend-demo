<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  presets: {
    type: Array,
    default: () => [],
  },
  placeholder: {
    type: String,
    default: '选择或输入标签，按回车添加',
  },
  chipTone: {
    type: String,
    default: 'teal', // 'teal' | 'gray'
  },
  maxTags: {
    type: Number,
    default: 12,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const rootRef = ref(null)
const inputRef = ref(null)
const isOpen = ref(false)
const inputText = ref('')

const selectedTags = computed(() =>
  Array.isArray(props.modelValue) ? props.modelValue : [],
)

const filteredPresets = computed(() => {
  const kw = inputText.value.trim().toLowerCase()
  const list = Array.isArray(props.presets) ? props.presets : []
  if (!kw) return list
  return list.filter((tag) => tag.toLowerCase().includes(kw))
})

const pendingCustomTag = computed(() => {
  const val = inputText.value.trim()
  if (!val) return ''
  const existsInSelected = selectedTags.value.some(
    (item) => item.toLowerCase() === val.toLowerCase(),
  )
  if (existsInSelected) return ''
  const existsInPresets = (props.presets || []).some(
    (item) => item.toLowerCase() === val.toLowerCase(),
  )
  return existsInPresets ? '' : val
})

function openDropdown() {
  if (props.disabled) return
  isOpen.value = true
}

function toggleDropdown() {
  if (props.disabled) return
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    inputRef.value?.focus()
  }
}

function focusInput() {
  if (props.disabled) return
  openDropdown()
  inputRef.value?.focus()
}

function addTag(rawTag) {
  if (props.disabled) return
  const clean = String(rawTag || '').trim()
  if (!clean) return
  if (selectedTags.value.some((item) => item.toLowerCase() === clean.toLowerCase())) {
    return
  }
  if (selectedTags.value.length >= props.maxTags) {
    return
  }
  emit('update:modelValue', [...selectedTags.value, clean])
}

function removeTag(tag) {
  if (props.disabled) return
  emit(
    'update:modelValue',
    selectedTags.value.filter((item) => item !== tag),
  )
}

function togglePreset(tag) {
  if (props.disabled) return
  if (selectedTags.value.includes(tag)) {
    removeTag(tag)
  } else {
    addTag(tag)
  }
  inputText.value = ''
  inputRef.value?.focus()
}

function commitInput() {
  if (props.disabled) return
  const parts = inputText.value
    .split(/[,，、;；]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (parts.length === 0) return

  const next = [...selectedTags.value]
  for (const part of parts) {
    if (next.length >= props.maxTags) break
    if (!next.some((item) => item.toLowerCase() === part.toLowerCase())) {
      next.push(part)
    }
  }
  emit('update:modelValue', next)
  inputText.value = ''
}

function handleInput() {
  openDropdown()
  if (/[,，、;；]$/.test(inputText.value)) {
    commitInput()
  }
}

function handleBackspace() {
  if (!inputText.value && selectedTags.value.length > 0) {
    removeTag(selectedTags.value[selectedTags.value.length - 1])
  }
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
    class="boss-tag-select"
    :class="{ open: isOpen, disabled }"
  >
    <div class="tag-control" @click="focusInput">
      <div class="tag-content">
        <span
          v-for="tag in selectedTags"
          :key="tag"
          class="selected-chip"
          :class="chipTone"
        >
          <span>{{ tag }}</span>
          <button
            type="button"
            class="chip-remove"
            :aria-label="`移除 ${tag}`"
            @click.stop="removeTag(tag)"
          >
            ×
          </button>
        </span>

        <input
          ref="inputRef"
          v-model="inputText"
          type="text"
          class="tag-inline-input"
          :disabled="disabled"
          :placeholder="selectedTags.length === 0 ? placeholder : '继续选择或输入…'"
          @focus="openDropdown"
          @input="handleInput"
          @keydown.enter.prevent="commitInput"
          @keydown.backspace="handleBackspace"
        />
      </div>

      <button
        type="button"
        class="chevron-btn"
        aria-label="展开或收起标签列表"
        :disabled="disabled"
        @click.stop="toggleDropdown"
      >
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
    </div>

    <Transition name="boss-drop">
      <div v-if="isOpen" class="select-menu" role="listbox" aria-multiselectable="true">
        <button
          v-if="pendingCustomTag"
          type="button"
          class="custom-add-btn"
          @click="commitInput"
        >
          <span>+ 添加自定义标签「{{ pendingCustomTag }}」</span>
          <span class="custom-key-hint">回车添加</span>
        </button>

        <div class="menu-section-head">
          <span>常用标签（点击多选或取消）</span>
          <span class="count-text">{{ selectedTags.length }} / {{ maxTags }}</span>
        </div>

        <div v-if="filteredPresets.length === 0" class="menu-empty">
          无匹配推荐标签，可直接按回车添加「{{ inputText.trim() }}」
        </div>

        <div v-else class="preset-grid">
          <button
            v-for="tag in filteredPresets"
            :key="tag"
            type="button"
            class="preset-pill"
            :class="{ selected: selectedTags.includes(tag) }"
            :aria-pressed="selectedTags.includes(tag)"
            @click="togglePreset(tag)"
          >
            <svg
              v-if="selectedTags.includes(tag)"
              viewBox="0 0 14 14"
              width="12"
              height="12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2.8 7.2L5.6 10L11.2 4"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <span>{{ tag }}</span>
          </button>
        </div>

        <div class="menu-foot">
          按回车或逗号可添加自定义标签 · 已选 {{ selectedTags.length }} / {{ maxTags }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.boss-tag-select {
  position: relative;
  width: 100%;
}

.tag-control {
  width: 100%;
  min-height: 44px;
  padding: 6px 10px 6px 12px;
  border-radius: 10px;
  border: 1px solid #e3e7ed;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: text;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.tag-control:hover {
  border-color: #9ee3e2;
}

.boss-tag-select.open .tag-control {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(0, 190, 189, 0.12);
}

.boss-tag-select.disabled .tag-control {
  opacity: 0.6;
  cursor: not-allowed;
}

.tag-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.selected-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.3;
}

.selected-chip.teal {
  background-color: var(--brand-soft);
  border: 1px solid #cceeee;
  color: var(--brand-dark);
}

.selected-chip.gray {
  background-color: #f3f4f6;
  border: 1px solid #e5e7eb;
  color: #374151;
}

.chip-remove {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  color: inherit;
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

.tag-inline-input {
  flex: 1;
  min-width: 120px;
  height: 28px;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13.5px;
  color: var(--text-primary);
}

.tag-inline-input::placeholder {
  color: #a6b0bc;
}

.chevron-btn {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.chevron-btn:hover:not(:disabled) {
  background-color: #f3fafa;
  color: var(--brand-dark);
}

.select-chevron {
  transition: transform 0.18s ease, color 0.18s ease;
}

.boss-tag-select.open .select-chevron {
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
  padding: 10px 12px;
  border: 1px solid #e5eff0;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 290px;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.custom-add-btn {
  width: 100%;
  padding: 8px 10px;
  border-radius: 8px;
  background-color: var(--brand-soft);
  border: 1px dashed var(--brand-border);
  color: var(--brand-dark);
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  transition: background-color 0.15s ease;
}

.custom-add-btn:hover {
  background-color: #d8f4f4;
}

.custom-key-hint {
  font-size: 11.5px;
  opacity: 0.85;
  flex-shrink: 0;
}

.menu-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-muted);
}

.count-text {
  font-weight: 500;
}

.preset-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.preset-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background-color: #f8fafb;
  color: var(--text-secondary);
  font-size: 12.5px;
  line-height: 1.3;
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
  padding: 12px 8px;
  font-size: 12.5px;
  color: var(--text-muted);
  text-align: center;
}

.menu-foot {
  padding-top: 6px;
  border-top: 1px solid #eef2f5;
  font-size: 11.5px;
  color: var(--text-muted);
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
  .tag-inline-input {
    font-size: 16px;
  }
}
</style>
