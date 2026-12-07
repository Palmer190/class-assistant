<template>
  <button
    type="button"
    class="kpi-card"
    :class="`kpi-card--${tone || 'default'}`"
    @click="onClick"
  >
    <span class="kpi-card__label">{{ label }}</span>
    <span class="kpi-card__value">{{ value }}</span>
    <span v-if="tag" class="kpi-card__tag">{{ tag }}</span>
    <span v-if="note" class="kpi-card__note">{{ note }}</span>
  </button>
</template>

<script setup>
const props = defineProps({
  label: { type: String, default: '' },
  value: { type: [String, Number], default: '' },
  note: { type: String, default: '' },
  tone: { type: String, default: 'default' },
  tag: { type: String, default: '' }
})
const emit = defineEmits(['click'])
function onClick() {
  emit('click', { label: props.label, value: props.value, tone: props.tone, tag: props.tag })
}
</script>

<style scoped>
.kpi-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 132px;
  padding: 14px 16px;
  border: 1px solid var(--line);
  border-left: 4px solid var(--accent);
  background: var(--surface);
  color: var(--ink);
  text-align: left;
  cursor: pointer;
}
.kpi-card:hover { border-color: var(--accent); }
.kpi-card--green { border-left-color: var(--green); }
.kpi-card--ochre { border-left-color: var(--ochre); }
.kpi-card--red { border-left-color: var(--red); }
.kpi-card__label { color: var(--muted); font-size: 12px; }
.kpi-card__value { font-size: 26px; font-weight: 700; line-height: 1.1; }
.kpi-card__tag { color: var(--accent); font-size: 11px; }
.kpi-card__note { color: var(--inkSoft); font-size: 12px; }
</style>
