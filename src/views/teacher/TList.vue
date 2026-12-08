<template>
  <main class="teacher-layout">
    <SideBar />
    <section class="teacher-main">
      <PageHead
        kicker="TEACHER / 统计名单详情"
        title="统计名单详情"
        desc="按统计项筛选名单：从台账数字卡或统计图表下钻而来，也可在本页改选作业与状态"
      >
        <template #actions>
          <button type="button" class="btn" data-act="list-back" @click="go('t-stats')">返回统计</button>
        </template>
      </PageHead>

      <div class="filter-bar">
        <label class="filter-item">
          <span>作业</span>
          <select v-model="hw" data-act="hw">
            <option value="all">全部作业（汇总）</option>
            <option v-for="h in scopedHomeworks" :key="h.id" :value="h.id">{{ h.id }} · {{ h.name }}</option>
          </select>
        </label>
        <label class="filter-item">
          <span>统计项</span>
          <select v-model="state" data-act="state">
            <option v-for="o in stateOptions" :key="o.key" :value="o.key">{{ o.label }}</option>
          </select>
        </label>
        <label class="filter-item">
          <span>课程</span>
          <select v-model="courseId">
            <option value="">全部课程</option>
            <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>
      </div>

      <section class="card">
        <div class="card-head">
          <h2>{{ stateLabel }} · 名单</h2>
          <span class="card-head__meta">{{ sourceLabel }}</span>
        </div>
        <div class="table-scroll">
          <LedgerTable :rows="rows" :row-key="(row) => `${row.hwId || ''}:${row.studentId}`" />
        </div>
        <p class="footnote">
          当前筛选：{{ stateLabel }} · {{ rows.length }} 人次 · 得分合计 {{ scoreSum }}
          （汇总口径按作业×学生人次累计，同一学生可能出现在多份作业中）
        </p>
      </section>
    </section>
  </main>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import LedgerTable from '../../components/LedgerTable.vue'

const store = useAppStore()
const route = useRoute()
const router = useRouter()

const hw = ref('all')
const state = ref('all')
const courseId = ref('')

watch(
  () => route.query,
  (q) => {
    hw.value = String(q.hw || 'all')
    state.value = String(q.state || 'all')
    courseId.value = String(q.course || '')
  },
  { immediate: true }
)

const stateOptions = [
  { key: 'all', label: '全部' },
  { key: 'on_time', label: '正常提交' },
  { key: 'late', label: '补交' },
  { key: 'missing', label: '未交' },
  { key: 'submitted', label: '已交（含补交）' },
  { key: 'not_submitted', label: '未提交' }
]
const stateLabel = computed(() => stateOptions.find((o) => o.key === state.value)?.label || state.value)

const courses = computed(() => store.DB.courses || [])
const scopedHomeworks = computed(() =>
  (store.DB.homeworks || []).filter((h) => !courseId.value || h.courseId === courseId.value)
)
const hwIds = computed(() => {
  if (hw.value !== 'all' && store.DB.homeworks.some((h) => h.id === hw.value)) return [hw.value]
  return scopedHomeworks.value.map((h) => h.id)
})

const allRows = computed(() =>
  hwIds.value.flatMap((id) => store.ledgerOf(id).rows.map((row) => ({ ...row, hwId: id })))
)
const rows = computed(() => {
  if (state.value === 'all') return allRows.value
  if (state.value === 'submitted') {
    return allRows.value.filter((r) => r.state === 'on_time' || r.state === 'late')
  }
  return allRows.value.filter((r) => r.state === state.value)
})
const scoreSum = computed(() => rows.value.reduce((n, r) => n + r.score, 0))

const sourceLabel = computed(() => {
  if (hw.value !== 'all' && store.DB.homeworks.some((h) => h.id === hw.value)) {
    return `${hw.value} · ${store.DB.homeworks.find((h) => h.id === hw.value).name}`
  }
  return `${hwIds.value.length} 次作业汇总`
})

function go(name) {
  router.push({ name })
}
</script>

<style scoped>
.teacher-layout { display: flex; align-items: stretch; }
.teacher-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 8px 12px; background: var(--surface); color: var(--ink); font: inherit; font-size: 12px; }
.btn:hover { background: var(--ink); color: var(--sidebarText); }
.filter-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin: 20px 0; }
.filter-item { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; }
.filter-item span { color: var(--muted); }
select { min-width: 180px; padding: 8px 10px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.card-head__meta { color: var(--muted); font-size: 12px; }
.table-scroll { overflow-x: auto; padding: 8px 18px 14px; }
.footnote { margin: 0; padding: 12px 18px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; line-height: 1.6; }
</style>
