<template>
  <main class="student-layout">
    <SideBar />
    <section class="student-main">
      <PageHead
        kicker="STUDENT / 作业中心"
        title="学生作业中心"
        desc="按学期、课程、状态与关键词查找课堂作业；点击卡片查看详情与提交"
      >
        <template #actions>
          <button type="button" class="icon-btn" data-act="grades" @click="go('s-grades')">我的成绩</button>
          <button type="button" class="icon-btn" data-act="profile" @click="go('s-profile')">个人中心</button>
        </template>
      </PageHead>

      <div class="filter-bar">
        <label class="field-inline">
          <span>学期</span>
          <select v-model="filters.term" data-act="term">
            <option value="">全部学期</option>
            <option v-for="t in store.DB.terms" :key="t.id" :value="t.id">{{ t.label || t.name }}</option>
          </select>
        </label>
        <label class="field-inline">
          <span>课程</span>
          <select v-model="filters.course" data-act="course">
            <option value="">全部课程</option>
            <option v-for="c in filteredCourses" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>
        <label class="field-inline">
          <span>状态</span>
          <select v-model="filters.status" data-act="status">
            <option value="">全部状态</option>
            <option v-for="opt in STATUS_OPTIONS" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </label>
        <label class="field-inline">
          <span>关键词</span>
          <input v-model="filters.keyword" type="search" data-act="keyword" placeholder="作业名称 / 编号" />
        </label>
      </div>

      <section class="card-grid">
        <a
          v-for="row in rows"
          :key="row.hw.id"
          class="hw-card"
          :data-hw="row.hw.id"
          :href="'/s-detail?hw=' + row.hw.id"
          @click.prevent="open(row.hw)"
        >
          <div class="hw-card__head">
            <span class="mono muted">{{ row.hw.id }} · 第{{ row.hw.seq }}次</span>
            <StatusBadge :state="row.status" />
          </div>
          <h2>{{ row.hw.name }}</h2>
          <p class="sub">{{ termLabel(row.hw.termId) }} / {{ courseName(row.hw.courseId) }}</p>
          <p class="mono small">{{ row.hw.openAt }} → {{ row.hw.closeAt }}</p>
          <div class="hw-card__foot">
            <span>我的提交：<StatusBadge :state="row.myState" /></span>
            <span class="score mono">{{ row.scoreText }}</span>
          </div>
        </a>
        <p v-if="!rows.length" class="empty">当前筛选下暂无作业</p>
      </section>
      <Toast />
    </section>
  </main>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import { hwStatus, submitKind } from '../../utils/status.js'
import { scoreOf } from '../../utils/scores.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import StatusBadge from '../../components/StatusBadge.vue'
import Toast from '../../components/Toast.vue'

const store = useAppStore()
const router = useRouter()
const me = computed(() => store.S || {})

const STATUS_OPTIONS = [
  { value: 'not_started', label: '未开始' },
  { value: 'open', label: '进行中' },
  { value: 'closed', label: '已关闭' },
  { value: 'none', label: '我未提交' },
  { value: 'missing', label: '未交（已扣分）' },
  { value: 'on_time', label: '正常提交' },
  { value: 'late', label: '补交' }
]

const filters = ref({ term: '', course: '', status: '', keyword: '' })
const filteredCourses = computed(() => {
  const term = filters.value.term
  return (store.DB.courses || []).filter((c) => !term || c.termId === term)
})
watch(() => filters.value.term, () => { filters.value.course = '' })

function isClosed(hw) {
  return hw.status === 'closed_manual' || hw.status === 'closed_auto'
}
function myStateOf(hw) {
  const sub = (store.DB.submissions[hw.id] || {})[me.value.id]
  if (sub) return sub.state
  const kind = submitKind(hw, 'now', false)
  return kind === 'none' ? 'not_submitted' : kind
}
function scoreText(state, hw) {
  const n = scoreOf(state, hw)
  return n ? `${n > 0 ? '+' : ''}${n} 分` : '暂不计分'
}

const rows = computed(() => {
  const { term, course, status, keyword } = filters.value
  return (store.DB.homeworks || [])
    .filter((hw) => (!term || hw.termId === term) && (!course || hw.courseId === course))
    .map((hw) => {
      const state = hwStatus(hw, 'now')
      const myState = myStateOf(hw)
      return { hw, status: state, myState, scoreText: scoreText(myState, hw) }
    })
    .filter((row) => {
      const { status, keyword } = filters.value
      if (status) {
        let hit
        if (status === 'closed') hit = String(row.status).startsWith('closed')
        else if (status === 'none') hit = row.myState === 'not_submitted'
        else hit = row.status === status || row.myState === status
        if (!hit) return false
      }
      if (keyword && !`${row.hw.name} ${row.hw.id}`.toLowerCase().includes(String(keyword).toLowerCase())) return false
      return true
    })
})

function termLabel(id) {
  const t = store.DB.terms.find((x) => x.id === id)
  return t ? (t.label || t.name) : '—'
}
function courseName(id) {
  return store.DB.courses.find((c) => c.id === id)?.name || '—'
}
function open(hw) {
  if (router) router.push({ name: 's-detail', query: { hw: hw.id } })
}
function go(name) {
  if (router) router.push({ name })
}
</script>

<style scoped>
.student-layout { display: flex; align-items: stretch; }
.student-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.icon-btn {
  padding: 8px 10px; border: 1px solid var(--ink); background: var(--surface);
  color: var(--ink); font: inherit; font-size: 12px; cursor: pointer;
}
.icon-btn:hover { background: var(--ink); color: var(--sidebarText); }
.filter-bar { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 16px; padding: 12px 0; }
.field-inline { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; }
.field-inline > span { color: var(--muted); }
select, input {
  min-width: 140px; padding: 6px 8px; border: 1px solid var(--line);
  background: var(--surface); color: var(--ink); font: inherit;
}
.card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; margin-top: 8px; }
.hw-card {
  display: block; padding: 16px 18px; border: 1px solid var(--line);
  background: var(--surface); color: var(--ink); text-decoration: none;
}
.hw-card:hover { border-color: var(--accent); box-shadow: 0 4px 14px rgba(33, 31, 26, 0.08); }
.hw-card__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.hw-card h2 { margin: 10px 0 6px; font-family: "Songti SC", serif; font-size: 17px; }
.hw-card__foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px dashed var(--line); font-size: 12px; }
.score { color: var(--accent); font-weight: 600; }
.sub { margin: 0 0 4px; color: var(--inkSoft); font-size: 12px; }
.small { font-size: 12px; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
.empty { padding: 28px; color: var(--muted); text-align: center; }
</style>
