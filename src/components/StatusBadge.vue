<template>
  <span class="stamp" :class="`stamp--${state || 'unknown'}`">
    <span class="stamp__block" aria-hidden="true"></span>
    <span class="stamp__text">{{ label }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'

// 标签逐字取自 SPEC.enums.homeworkStatus / submitStatus。
const LABELS = {
  not_started: '未开始',
  open: '进行中',
  closed_manual: '已关闭·手动',
  closed_auto: '已关闭·自动',
  not_submitted: '未提交',
  on_time: '正常提交',
  late: '补交',
  missing: '未交（已扣分）'
}

const props = defineProps({
  state: { type: String, required: true },
  kind: { type: String, default: '' }
})
const label = computed(() => LABELS[props.state] || props.state)
</script>

<style scoped>
.stamp {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--inkSoft);
  font-size: 12px;
  white-space: nowrap;
}
.stamp__block {
  width: 12px;
  height: 12px;
  border: 1px solid currentColor;
  background: var(--muted);
  transform: rotate(8deg);
}
.stamp--open .stamp__block,
.stamp--on_time .stamp__block { background: var(--green); color: var(--green); }
.stamp--late .stamp__block { background: var(--ochre); color: var(--ochre); }
.stamp--missing .stamp__block,
.stamp--closed_manual .stamp__block,
.stamp--closed_auto .stamp__block { background: var(--red); color: var(--red); }
.stamp--not_started .stamp__block,
.stamp--not_submitted .stamp__block { background: var(--surface); color: var(--muted); }
.stamp--open .stamp__text,
.stamp--on_time .stamp__text { color: var(--green); }
.stamp--late .stamp__text { color: var(--ochre); }
.stamp--missing .stamp__text { color: var(--red); }
</style>
