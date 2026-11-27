<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '请选择截止日期（默认当日 24:00 截止）',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(false)
const openUp = ref(false)
const rootRef = ref(null)

const now = new Date()
const viewYear = ref(now.getFullYear())
const viewMonth = ref(now.getMonth()) // 0-11

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const todayKey = computed(() => toDateKey(new Date()))

const selectedKey = computed(() => {
  if (!props.modelValue) return ''
  return String(props.modelValue).slice(0, 10)
})

function syncViewToSelected() {
  if (/^\d{4}-\d{2}-\d{2}$/.test(selectedKey.value)) {
    const [y, m] = selectedKey.value.split('-').map(Number)
    viewYear.value = y
    viewMonth.value = m - 1
  } else {
    const d = new Date()
    viewYear.value = d.getFullYear()
    viewMonth.value = d.getMonth()
  }
}

watch(
  () => props.modelValue,
  () => {
    if (isOpen.value) syncViewToSelected()
  },
)

const calendarCells = computed(() => {
  const year = viewYear.value
  const month = viewMonth.value
  const firstDay = new Date(year, month, 1)
  const leadingOffset = (firstDay.getDay() + 6) % 7 // Monday = 0
  const gridStart = new Date(year, month, 1 - leadingOffset)

  const cells = []
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
    )
    const key = toDateKey(cellDate)
    cells.push({
      key,
      day: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === month,
      isToday: key === todayKey.value,
      isSelected: key === selectedKey.value,
    })
  }
  return cells
})

function toggleOpen() {
  if (props.disabled) return
  if (!isOpen.value) {
    syncViewToSelected()
    if (rootRef.value) {
      const rect = rootRef.value.getBoundingClientRect()
      openUp.value = rect.bottom + 340 > window.innerHeight && rect.top > 340
    }
    isOpen.value = true
  } else {
    isOpen.value = false
  }
}

function shiftMonth(delta) {
  const next = new Date(viewYear.value, viewMonth.value + delta, 1)
  viewYear.value = next.getFullYear()
  viewMonth.value = next.getMonth()
}

function shiftYear(delta) {
  viewYear.value += delta
}

function pickCell(cell) {
  emit('update:modelValue', cell.key)
  isOpen.value = false
}

function pickOffsetDays(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  const key = toDateKey(d)
  emit('update:modelValue', key)
  isOpen.value = false
}

function clearDate() {
  emit('update:modelValue', '')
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
  <div ref="rootRef" class="boss-date-picker" :class="{ open: isOpen, disabled }">
    <button
      type="button"
      class="picker-trigger"
      :aria-expanded="isOpen"
      :disabled="disabled"
      @click="toggleOpen"
    >
      <span class="trigger-left">
        <template v-if="selectedKey">
          <span class="date-text">{{ selectedKey }}</span>
          <span class="cutoff-badge">24:00 截止</span>
        </template>
        <span v-else class="placeholder-text">{{ placeholder }}</span>
      </span>

      <span class="trigger-right">
        <button
          v-if="selectedKey && !disabled"
          type="button"
          class="clear-date-btn"
          aria-label="清除日期"
          @click.stop="clearDate"
        >
          ×
        </button>

        <svg
          class="calendar-icon"
          viewBox="0 0 18 18"
          width="16"
          height="16"
          fill="none"
          aria-hidden="true"
        >
          <rect x="2.5" y="3.5" width="13" height="12" rx="2.4" stroke="currentColor" stroke-width="1.4" />
          <path d="M6 2V4.5M12 2V4.5M2.5 7.5H15.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
        </svg>
      </span>
    </button>

    <div
      v-if="isOpen"
      class="mobile-cal-backdrop"
      aria-hidden="true"
      @click="isOpen = false"
    ></div>

    <Transition name="boss-drop">
      <div
        v-if="isOpen"
        class="calendar-popover"
        :class="{ 'open-up': openUp }"
        role="dialog"
        aria-label="选择截止日期"
      >
        <header class="cal-header">
          <div class="nav-group">
            <button type="button" class="nav-btn" title="上一年" @click="shiftYear(-1)">«</button>
            <button type="button" class="nav-btn" title="上个月" @click="shiftMonth(-1)">‹</button>
          </div>

          <div class="cal-title">{{ viewYear }}年 {{ viewMonth + 1 }}月</div>

          <div class="nav-group">
            <button type="button" class="nav-btn" title="下个月" @click="shiftMonth(1)">›</button>
            <button type="button" class="nav-btn" title="下一年" @click="shiftYear(1)">»</button>
          </div>
        </header>

        <div class="weekday-row">
          <span v-for="wd in WEEKDAYS" :key="wd" class="weekday-cell">{{ wd }}</span>
        </div>

        <div class="days-grid">
          <button
            v-for="cell in calendarCells"
            :key="cell.key"
            type="button"
            class="day-cell"
            :class="{
              muted: !cell.inCurrentMonth,
              today: cell.isToday,
              selected: cell.isSelected,
            }"
            @click="pickCell(cell)"
          >
            {{ cell.day }}
          </button>
        </div>

        <footer class="cal-footer">
          <div class="quick-pills">
            <button type="button" class="quick-pill" @click="pickOffsetDays(7)">7天后</button>
            <button type="button" class="quick-pill" @click="pickOffsetDays(14)">14天后</button>
            <button type="button" class="quick-pill" @click="pickOffsetDays(30)">30天后</button>
          </div>
          <div class="footer-right">
            <button type="button" class="clear-link" @click="clearDate">清空</button>
            <span class="cutoff-note">当日 24:00 截止</span>
          </div>
        </footer>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.boss-date-picker {
  position: relative;
  width: 100%;
}

.picker-trigger {
  width: 100%;
  height: 44px;
  padding: 0 14px;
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

.picker-trigger:hover:not(:disabled) {
  border-color: #9ee3e2;
}

.boss-date-picker.open .picker-trigger,
.picker-trigger:focus-visible {
  outline: none;
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(0, 190, 189, 0.12);
}

.boss-date-picker.disabled .picker-trigger {
  opacity: 0.6;
  cursor: not-allowed;
}

.trigger-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  overflow: hidden;
}

.date-text {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.cutoff-badge {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--brand-dark);
  background-color: var(--brand-soft);
  padding: 2px 7px;
  border-radius: 6px;
  white-space: nowrap;
}

.placeholder-text {
  font-size: 13.5px;
  color: #a6b0bc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.trigger-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.clear-date-btn {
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
  transition: background-color 0.15s ease, color 0.15s ease;
}

.clear-date-btn:hover {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.calendar-icon {
  color: #9ca3af;
  transition: color 0.16s ease;
}

.boss-date-picker.open .calendar-icon {
  color: var(--brand-dark);
}

.calendar-popover {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  width: 312px;
  z-index: 65;
  background-color: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5eff0;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.14);
  padding: 14px 14px 12px;
}

.calendar-popover.open-up {
  top: auto;
  bottom: calc(100% + 6px);
}

.cal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.nav-group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.nav-btn {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  font-size: 15px;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.nav-btn:hover {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.cal-title {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--text-primary);
}

.weekday-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 6px;
}

.weekday-cell {
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-muted);
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
}

.day-cell {
  width: 100%;
  height: 34px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}

.day-cell.muted {
  color: #cbd5e1;
}

.day-cell:hover:not(.selected) {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.day-cell.today:not(.selected) {
  border: 1.5px solid var(--brand);
  color: var(--brand-dark);
  font-weight: 600;
}

.day-cell.selected {
  background-color: var(--brand);
  color: #ffffff;
  font-weight: 700;
  box-shadow: 0 3px 10px rgba(0, 190, 189, 0.28);
}

.cal-footer {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #eef2f5;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quick-pills {
  display: flex;
  align-items: center;
  gap: 6px;
}

.quick-pill {
  padding: 3px 9px;
  border-radius: 6px;
  background-color: #f4f6f8;
  color: var(--text-secondary);
  font-size: 11.5px;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.quick-pill:hover {
  background-color: var(--brand-soft);
  color: var(--brand-dark);
}

.footer-right {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
}

.clear-link {
  color: var(--text-secondary);
  font-size: 12px;
}

.clear-link:hover {
  color: var(--danger);
}

.cutoff-note {
  color: var(--brand-dark);
  font-weight: 500;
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

.mobile-cal-backdrop {
  display: none;
}

@media (max-width: 640px) {
  .mobile-cal-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background-color: rgba(17, 24, 39, 0.42);
    z-index: 64;
  }

  .calendar-popover,
  .calendar-popover.open-up {
    position: fixed;
    left: 50%;
    top: 50%;
    bottom: auto;
    transform: translate(-50%, -50%);
    width: min(328px, calc(100vw - 28px));
    z-index: 65;
  }
}
</style>
