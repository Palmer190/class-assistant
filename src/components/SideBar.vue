<template>
  <aside class="side-bar">
    <div class="side-bar__brand">课堂作业小助手 <span>V3.0</span></div>
    <nav class="side-bar__nav" aria-label="主导航">
      <a
        v-for="m in menu"
        :key="m.path"
        class="side-bar__link"
        :href="m.path"
        @click.prevent="go(m.path)"
      >
        <span>{{ m.label }}</span>
        <span v-if="m.badge" class="side-bar__badge">{{ m.badge }}</span>
      </a>
    </nav>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/index.js'
import { CLOCKS, submitKind } from '../utils/status.js'
import { resolveRoster } from '../utils/scores.js'

const store = useAppStore()
const router = useRouter()
const role = computed(() => store.S?.role || '')
const pendingBadge = computed(() => (store.pendingCount ? `待审核 ${store.pendingCount}` : ''))

// 学生只看本人：当前学期中已关闭、本人无有效提交的作业数。
// 教师端沿用台账的班级缺交数；管理员菜单不使用该徽章。
const missingBadge = computed(() => {
  if (role.value !== 'student') {
    const n = store.ledgerOf(store.DB.focusWorkId).missing
    return n ? `未交 ${n}` : ''
  }
  const me = store.S || {}
  const activeTerm = store.DB.terms.find((t) => t.active)?.id || ''
  const n = (store.DB.homeworks || []).filter((hw) => {
    if (activeTerm && hw.termId !== activeTerm) return false
    const hadSubmit = !!(store.DB.submissions[hw.id] || {})[me.id]
    if (!hadSubmit && !resolveRoster(hw, store.DB).includes(me.id)) return false
    return submitKind(hw, CLOCKS.now, hadSubmit) === 'missing'
  }).length
  return n ? `未交 ${n}` : ''
})

const menu = computed(() => {
  if (role.value === 'admin') {
    return [
      { path: '/a-dash', label: '管理员总览', badge: pendingBadge.value },
      { path: '/a-requests', label: '注册审核', badge: pendingBadge.value },
      { path: '/a-teachers', label: '教师账号管理' },
      { path: '/a-passwords', label: '学生密码管理' },
      { path: '/a-sms', label: '短信通知记录' }
    ]
  }
  if (role.value === 'teacher') {
    return [
      { path: '/t-dash', label: '教师工作台' },
      { path: '/t-termcourse', label: '学期课程' },
      { path: '/t-works', label: '作业管理' },
      { path: '/t-setup', label: '作业设置' },
      { path: '/t-roster', label: '学生名单' },
      { path: '/t-ledger', label: '本次作业台账', badge: missingBadge.value },
      { path: '/t-stats', label: '提交统计' },
      { path: '/t-list', label: '统计名单详情' },
      { path: '/t-profile', label: '教师个人中心' }
    ]
  }
  if (role.value === 'student') {
    return [
      { path: '/s-home', label: '作业中心' },
      { path: '/s-detail', label: '作业详情与提交' },
      { path: '/s-grades', label: '我的成绩', badge: missingBadge.value },
      { path: '/s-profile', label: '学生个人中心' }
    ]
  }
  return [
    { path: '/login', label: '登录' },
    { path: '/register-teacher', label: '教师注册' },
    { path: '/guide', label: '原型导览' }
  ]
})

function go(path) {
  if (router) router.push(path)
  else window.location.assign(path)
}
</script>

<style scoped>
.side-bar {
  width: 224px;
  flex: 0 0 224px;
  min-height: 100vh;
  padding: 20px 0;
  background: var(--sidebar);
  color: var(--sidebarText);
}
.side-bar__brand {
  padding: 0 18px 16px;
  border-bottom: 1px solid rgba(240, 235, 223, 0.2);
  font-family: "Songti SC", serif;
  font-size: 17px;
}
.side-bar__brand span { color: var(--ochre); font-size: 12px; }
.side-bar__nav { display: flex; flex-direction: column; padding-top: 10px; }
.side-bar__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 18px;
  color: inherit;
  font-size: 13px;
  text-decoration: none;
}
.side-bar__link:hover { background: rgba(240, 235, 223, 0.1); }
.side-bar__badge {
  padding: 1px 6px;
  border: 1px solid var(--ochre);
  color: var(--ochre);
  font-size: 11px;
  white-space: nowrap;
}
</style>
