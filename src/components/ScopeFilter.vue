<template>
  <div class="scope-filter">
    <label class="scope-filter__item">
      <span class="scope-filter__label">学期</span>
      <select :value="props.modelValue.term" @change="onChange('term', $event)">
        <option value="">全部学期</option>
        <option v-for="t in terms" :key="t.id" :value="t.id">{{ t.label || t.name }}</option>
      </select>
    </label>
    <label class="scope-filter__item">
      <span class="scope-filter__label">课程</span>
      <select :value="props.modelValue.course" @change="onChange('course', $event)">
        <option value="">全部课程</option>
        <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
    </label>
    <label class="scope-filter__item">
      <span class="scope-filter__label">作业</span>
      <select :value="props.modelValue.hw" @change="onChange('hw', $event)">
        <option value="all">全部作业（汇总）</option>
        <option v-for="h in homeworks" :key="h.id" :value="h.id">{{ h.name }}</option>
      </select>
    </label>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '../stores/index.js'

const props = defineProps({
  modelValue: { type: Object, default: () => ({ term: '', course: '', hw: 'all' }) }
})
const emit = defineEmits(['update:modelValue'])

const store = useAppStore()
const allTerms = computed(() => store.DB.terms || [])
const allCourses = computed(() => store.DB.courses || [])
const allHomeworks = computed(() => store.DB.homeworks || [])

const terms = computed(() => allTerms.value)
const courses = computed(() =>
  props.modelValue.term ? allCourses.value.filter((c) => c.termId === props.modelValue.term) : allCourses.value
)
const homeworks = computed(() => {
  let list = allHomeworks.value
  if (props.modelValue.term) list = list.filter((h) => h.termId === props.modelValue.term)
  if (props.modelValue.course) list = list.filter((h) => h.courseId === props.modelValue.course)
  return list
})

function onChange(key, event) {
  const next = { ...props.modelValue, [key]: event.target.value }
  if (key === 'term') {
    const valid = allCourses.value.filter((c) => !next.term || c.termId === next.term)
    if (next.course && !valid.some((c) => c.id === next.course)) {
      next.course = ''
      next.hw = 'all'
    }
  }
  if (key === 'course') {
    const valid = allHomeworks.value.filter(
      (h) => (!next.term || h.termId === next.term) && (!next.course || h.courseId === next.course)
    )
    if (next.hw !== 'all' && !valid.some((h) => h.id === next.hw)) next.hw = 'all'
  }
  emit('update:modelValue', next)
}
</script>

<style scoped>
.scope-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  padding: 12px 0;
}
.scope-filter__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}
.scope-filter__label { color: var(--muted); }
select {
  min-width: 150px;
  padding: 6px 8px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  font: inherit;
}
</style>
