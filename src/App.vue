<template>
  <div class="app-shell">
    <router-view />
    <Toast />
    <footer class="app-footer">全部数据虚构，不对应真实个人</footer>
  </div>
</template>

<script setup>
import Toast from './components/Toast.vue'
</script>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--paper);
  color: var(--ink);
}

.app-footer {
  margin-top: auto;
  padding: 12px 24px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 13px;
  text-align: center;
}
</style>
