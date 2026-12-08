<template>
  <main class="teacher-layout">
    <SideBar />
    <section class="teacher-main">
      <PageHead
        kicker="TEACHER / 本次作业台账"
        title="本次作业台账"
        desc="完整登记册：五类页签切换名单，顶部数字卡点击下钻至统计名单详情"
      >
        <template #actions>
          <button type="button" class="btn" data-act="ledger-list" @click="drill('all')">查看完整名单</button>
          <button type="button" class="btn" data-act="ledger-stats" @click="go('t-stats')">提交统计</button>
        </template>
      </PageHead>

      <div class="filter-bar">
        <label class="filter-item">
          <span>作业</span>
          <select v-model="hwId" data-act="hw">
            <option v-for="h in homeworks" :key="h.id" :value="h.id">{{ h.id }} · {{ h.name }}</option>
          </select>
        </label>
        <span class="filter-note">分母为有效名单，未提交也占一行；分值按作业配置计算</span>
      </div>

      <div class="kpi-grid">
        <KpiCard
          v-for="card in kpis"
          :key="card.label"
          :label="card.label"
          :value="card.value"
          :note="card.note"
          :tone="card.tone"
          @click="drill(card.state)"
        />
      </div>

      <section class="card">
        <div class="card-head">
          <h2>登记册 · {{ hwId }}</h2>
          <span class="card-head__meta">{{ hwName }}</span>
        </div>
        <div class="tabs" role="tablist" aria-label="提交状态页签">
          <button
            v-for="t in tabs"
            :key="t.key"
            type="button"
            class="tab"
            :class="{ 'tab--active': tab === t.key }"
            :data-tab="t.key"
            :aria-pressed="tab === t.key"
            @click="tab = t.key"
          >
            {{ t.label }} <span class="tab__count">{{ tabCount(t.key) }}</span>
          </button>
        </div>
        <div class="table-scroll">
          <LedgerTable :rows="rows" />
        </div>
        <p class="footnote">
          名单 {{ ledger.total }} · 正常 {{ ledger.onTime }} · 补交 {{ ledger.late }} ·
          未交 {{ ledger.missing }} · 得分合计 {{ scoreSum }}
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
import KpiCard from '../../components/KpiCard.vue'
import LedgerTable from '../../components/LedgerTable.vue'

const store = useAppStore()
const router = useRouter()

const homeworks = computed(() => store.DB.homeworks || [])
const hwId = ref(store.DB.focusWorkId || 'HW-03')
const hwName = computed(() => homeworks.value.find((h) => h.id === hwId.value)?.name || '')

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'on_time', label: '正常提交' },
  { key: 'late', label: '补交' },
  { key: 'missing', label: '未交' },
  { key: 'submitted', label: '已交' }
]
const tab = ref('all')

const ledger = computed(() => store.ledgerOf(hwId.value))
const scoreSum = computed(() => ledger.value.rows.reduce((n, r) => n + r.score, 0))

const kpis = computed(() => [
  { label: '正常提交', value: ledger.value.onTime, note: '每人按作业分值计分', tone: 'green', state: 'on_time' },
  { label: '补交', value: ledger.value.late, note: '关闭后提交', tone: 'ochre', state: 'late' },
  { label: '未交', value: ledger.value.missing, note: '已关闭且未提交', tone: 'red', state: 'missing' },
  { label: '得分合计', value: scoreSum.value, note: '正常 + 补交 − 未交', tone: 'default', state: 'all' }
])

function tabCount(key) {
  const L = ledger.value
  if (key === 'all') return L.total
  if (key === 'submitted') return L.submitted
  if (key === 'on_time') return L.onTime
  if (key === 'late') return L.late
  if (key === 'missing') return L.missing
  return 0
}

const rows = computed(() => {
  const L = ledger.value
  if (tab.value === 'all') return L.rows
  if (tab.value === 'submitted') {
    return L.rows.filter((r) => r.state === 'on_time' || r.state === 'late')
  }
  return L.rows.filter((r) => r.state === tab.value)
})

function drill(state) {
  router.push({ name: 't-list', query: { hw: hwId.value, state } })
}

function go(name) {
  router.push({ name })
}
</script>

<style scoped>
.teacher-layout { display: flex; align-items: stretch; }
.teacher-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 8px 12px; background: var(--surface); color: var(--ink); font: inherit; font-size: 12px; }
.btn:hover { background: var(--ink); color: var(--sidebarText); }
.filter-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin: 20px 0 6px; }
.filter-item { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; }
.filter-item span { color: var(--muted); }
.filter-note { color: var(--muted); font-size: 12px; }
select { min-width: 260px; padding: 8px 10px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin: 14px 0 22px; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.card-head__meta { color: var(--muted); font-size: 12px; }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: 14px 18px 0; }
.tab { padding: 7px 12px; border: 1px solid var(--line); border-bottom: 2px solid transparent; background: var(--paper); color: var(--inkSoft); cursor: pointer; font: inherit; font-size: 13px; }
.tab--active { border-color: var(--ink); border-bottom-color: var(--accent); background: var(--surface); color: var(--ink); font-weight: 600; }
.tab__count { color: var(--accent); font-size: 11px; font-variant-numeric: tabular-nums; }
.table-scroll { overflow-x: auto; padding: 12px 18px 14px; }
.footnote { margin: 0; padding: 12px 18px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; }
@media (max-width: 1100px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
