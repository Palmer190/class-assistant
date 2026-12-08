<template>
  <header class="page-head">
    <div class="page-head__text">
      <p v-if="kicker" class="page-head__kicker">{{ kicker }}</p>
      <h1 class="page-head__title">{{ title }}</h1>
      <p v-if="desc" class="page-head__desc">{{ desc }}</p>
    </div>
    <div v-if="$slots.actions || actions" class="page-head__actions">
      <slot name="actions">{{ actions }}</slot>
    </div>
  </header>
</template>

<script setup>
defineProps({
  kicker: { type: String, default: '' },
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  actions: { type: [String, Array, Boolean], default: '' }
})
</script>

<style scoped>
.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 14px;
  border-bottom: 2px solid var(--ink);
}
.page-head__kicker {
  margin: 0 0 4px;
  color: var(--accent);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.page-head__title {
  margin: 0;
  font-family: "Songti SC", "Source Han Serif SC", serif;
  font-size: 28px;
  line-height: 1.2;
}
.page-head__desc {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
}
.page-head__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}
</style>
