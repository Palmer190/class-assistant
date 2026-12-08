<template>
  <main class="teacher-layout">
    <SideBar />
    <section class="teacher-main">
      <PageHead
        kicker="TEACHER / 工作台"
        title="教师工作台"
        desc="任意学期、课程与作业的提交总览；四项操作与筛选同页，不再单列快捷卡片"
      >
        <template #actions>
          <button
            v-for="act in quickActions"
            :key="act.to"
            type="button"
            class="icon-btn"
            data-act="nav"
            :title="act.label"
            @click="go(act.to)"
          >
            <span class="icon-btn__glyph" aria-hidden="true">{{ act.icon }}</span>
            <span>{{ act.label }}</span>
          </button>
        </template>
      </PageHead>

      <div class="scope-bar">
        <ScopeFilter v-model="scope" />
      </div>

      <div class="kpi-grid">
        <KpiCard
          v-for="card in kpis"
          :key="card.label"
          :label="card.label"
          :value="card.value"
          :note="card.note"
          :tone="card.tone"
          @click="go('t-stats')"
        />
      </div>

      <section class="card">
        <div class="card-head">
          <h2>焦点作业明细 · {{ focusHw.id }}</h2>
          <span class="card-head__meta">{{ focusHw.name }}</span>
        </div>
        <p class="notice">
          焦点作业固定为 {{ focusHw.id }}（{{ focusLedger.total }} 人 / {{ focusStats.scoreSum }} 分基线），单独呈现台账；上方 KPI 随三级筛选汇总。
        </p>
        <div class="table-scroll">
          <LedgerTable :rows="focusLedger.rows" />
        </div>
        <p class="footnote">
          名单 {{ focusLedger.total }} · 正常 {{ focusLedger.onTime }} · 补交 {{ focusLedger.late }} ·
          未交 {{ focusLedger.missing }} · 得分合计 {{ focusStats.scoreSum }}
        </p>
      </section>
    </section>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import ScopeFilter from '../../components/ScopeFilter.vue'
import KpiCard from '../../components/KpiCard.vue'
import LedgerTable from '../../components/LedgerTable.vue'

const store = useAppStore()
const router = useRouter()

const quickActions = [
  { to: 't-works', label: '作业管理与关闭', icon: '▤' },
  { to: 't-stats', label: '提交统计图表', icon: '▦' },
  { to: 't-roster', label: '学生名单', icon: '☰' },
  { to: 't-setup', label: '配置作业', icon: '⚙' }
]

// 三级筛选：term / course / hw；hw 的 'all' 表示全部作业汇总。
const scope = ref({ term: '', course: '', hw: 'all' })

const scopedHwIds = computed(() => {
  let list = store.DB.homeworks || []
  const { term, course, hw } = scope.value
  if (term) list = list.filter((h) => h.termId === term)
  if (course) list = list.filter((h) => h.courseId === course)
  if (hw && hw !== 'all') list = list.filter((h) => h.id === hw)
  return list.map((h) => h.id)
})

const stats = computed(() => store.statsSummary(scopedHwIds.value))
const kpis = computed(() => [
  { label: '名单人次', value: stats.value.total, note: '按筛选口径累计', tone: 'default' },
  { label: '正常提交', value: stats.value.onTime, note: `${stats.value.onTimePct}% 的名单人次`, tone: 'green' },
  { label: '补交', value: stats.value.late, note: `${stats.value.latePct}% 的名单人次`, tone: 'ochre' },
  { label: '未交', value: stats.value.missing, note: `${stats.value.missingPct}% 的名单人次`, tone: 'red' },
  { label: '得分合计', value: stats.value.scoreSum, note: '按作业分值配置计分', tone: 'default' }
])

const focusId = computed(() => store.DB.focusWorkId || 'HW-03')
const focusHw = computed(
  () => store.DB.homeworks.find((h) => h.id === focusId.value) || { id: focusId.value, name: '' }
)
const focusLedger = computed(() => store.ledgerOf(focusId.value))
const focusStats = computed(() => store.statsSummary([focusId.value]))

function currentQuery() {
  const q = {}
  if (scope.value.term) q.term = scope.value.term
  if (scope.value.course) q.course = scope.value.course
  q.hw = scope.value.hw || 'all'
  return q
}

function go(name) {
  if (router) router.push({ name, query: currentQuery() })
  else window.location.assign(`/${name}`)
}
</script>

<style scoped>
.teacher-layout { display: flex; align-items: stretch; }
.teacher-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border: 1px solid var(--ink);
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.icon-btn:hover { background: var(--ink); color: var(--sidebarText); }
.icon-btn__glyph { font-size: 15px; line-height: 1; color: var(--accent); }
.icon-btn:hover .icon-btn__glyph { color: var(--ochre); }
.scope-bar { margin-top: 16px; }
.kpi-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; margin: 12px 0 22px; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
}
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.card-head__meta { color: var(--muted); font-size: 12px; }
.notice { margin: 0; padding: 12px 18px; background: var(--paper); color: var(--inkSoft); font-size: 12px; line-height: 1.7; }
.table-scroll { overflow-x: auto; padding: 0 18px 14px; }
.footnote { margin: 0; padding: 12px 18px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; }
@media (max-width: 1200px) { .kpi-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 900px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
