<template>
  <div class="toast-host" aria-live="polite">
    <div v-if="visible" class="toast" role="status">{{ store.toast }}</div>
  </div>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { useAppStore } from '../stores/index.js'

const store = useAppStore()
const visible = ref(false)
let timer = null

watch(
  () => store.toast,
  (text) => {
    if (timer) clearTimeout(timer)
    timer = null
    if (!text) {
      visible.value = false
      return
    }
    visible.value = true
    timer = setTimeout(() => {
      visible.value = false
      store.toast = ''
      timer = null
    }, 2600)
  },
  { immediate: true }
)

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})
</script>

<style scoped>
.toast-host {
  position: fixed;
  right: 24px;
  bottom: 56px;
  z-index: 60;
  pointer-events: none;
}
.toast {
  max-width: 420px;
  padding: 10px 16px;
  border-left: 4px solid var(--accent);
  background: var(--ink);
  color: var(--sidebarText);
  font-size: 13px;
  box-shadow: 0 6px 20px rgba(33, 31, 26, 0.25);
}
</style>
