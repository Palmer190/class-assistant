<template>
  <main class="teacher-layout">
    <SideBar />
    <section class="teacher-main">
      <PageHead
        kicker="TEACHER / 提交统计"
        title="提交统计"
        desc="全部作业汇总与单次作业两种口径；柱形、扇区、图例与数字卡均可点击下钻名单"
      >
        <template #actions>
          <button type="button" class="btn" data-act="stats-ledger" @click="go('t-ledger')">本次台账</button>
        </template>
      </PageHead>

      <div class="filter-bar">
        <label class="filter-item">
          <span>统计范围</span>
          <select v-model="range" data-act="range">
            <option value="all">全部作业汇总</option>
            <option value="single">单次作业</option>
          </select>
        </label>
        <label class="filter-item">
          <span>学期</span>
          <select v-model="termId">
            <option value="">全部学期</option>
            <option v-for="t in terms" :key="t.id" :value="t.id">{{ t.label || t.name }}</option>
          </select>
        </label>
        <label class="filter-item">
          <span>课程</span>
          <select v-model="courseId">
            <option value="">全部课程</option>
            <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>
        <label v-if="range === 'single'" class="filter-item">
          <span>作业</span>
          <select v-model="hwId" data-act="hw">
            <option v-for="h in scopedHomeworks" :key="h.id" :value="h.id">{{ h.id }} · {{ h.name }}</option>
          </select>
        </label>
      </div>

      <div class="kpi-grid">
        <KpiCard
          v-for="card in cards"
          :key="card.label"
          :label="card.label"
          :value="card.value"
          :note="card.note"
          :tone="card.tone"
          @click="drill(card.state)"
        />
      </div>

      <div class="chart-grid">
        <section class="card">
          <div class="card-head">
            <h2>提交状态柱状图</h2>
            <span class="card-head__meta">点击柱形查看对应名单</span>
          </div>
          <div class="chart-body bars">
            <div v-for="g in barGroups" :key="g.id" class="bar-group" :data-hw="g.id">
              <div class="bar-stack" :style="{ height: BAR_HEIGHT + 'px' }">
                <button
                  v-for="s in states"
                  :key="s.key"
                  type="button"
                  class="bar"
                  :class="`bar--${s.tone}`"
                  :style="{ height: segHeight(g.values[s.key]) }"
                  :title="`${g.id} ${s.label} ${g.values[s.key]} 人`"
                  :data-state="s.key"
                  @click="drill(s.key, g.id)"
                ></button>
              </div>
              <span class="bar-group__label mono">{{ g.label }}</span>
            </div>
            <p v-if="!barGroups.length" class="empty">当前范围暂无作业</p>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2>提交状态饼图</h2>
            <span class="card-head__meta">点击扇区或图例查看名单</span>
          </div>
          <div class="chart-body pie-body">
            <svg class="pie" viewBox="0 0 140 140" role="img" aria-label="提交状态占比">
              <circle class="pie__bg" cx="70" cy="70" r="60" />
              <template v-for="seg in pieSegments" :key="seg.key">
                <circle
                  v-if="seg.full"
                  class="pie__slice"
                  :fill="seg.color"
                  cx="70" cy="70" r="60"
                  role="button"
                  :data-state="seg.key"
                  @click="drill(seg.key)"
                />
                <path
                  v-else
                  class="pie__slice"
                  :fill="seg.color"
                  :d="seg.path"
                  role="button"
                  :data-state="seg.key"
                  @click="drill(seg.key)"
                />
              </template>
              <text x="70" y="66" class="pie__total">{{ summary.total }}</text>
              <text x="70" y="82" class="pie__unit">人次</text>
            </svg>
            <div class="legend">
              <button
                v-for="s in legend"
                :key="s.key"
                type="button"
                class="legend__item"
                :data-state="s.key"
                @click="drill(s.key)"
              >
                <span class="legend__swatch" :class="`legend__swatch--${s.tone}`"></span>
                <span>{{ s.label }}</span>
                <b class="mono">{{ s.value }}</b>
                <small>{{ s.pct }}%</small>
              </button>
            </div>
          </div>
        </section>
      </div>

      <section class="card definition">
        <div class="card-head"><h2>口径说明</h2><span class="card-head__meta">人次 ≠ 人数</span></div>
        <div class="table-scroll">
          <table class="def">
            <thead><tr><th>指标</th><th>定义</th><th>分母</th><th>排除项</th></tr></thead>
            <tbody>
              <tr><td>名单人次</td><td>范围内每次作业的有效名单人数之和</td><td>各次作业名单人数累加</td><td>不在名单中的学生</td></tr>
              <tr><td>正常 / 补交 / 未交</td><td>按提交记录在作业台账中的状态计数</td><td>名单人次</td><td>未列入名单的记录</td></tr>
              <tr><td>得分合计</td><td>正常 + 补交 − 未交，按作业分值配置计分</td><td>—</td><td>尚未开放作业的人次</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>
  </main>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import KpiCard from '../../components/KpiCard.vue'

const store = useAppStore()
const router = useRouter()

const range = ref('all')
const hwId = ref(store.DB.focusWorkId || store.DB.homeworks[0]?.id || '')
const termId = ref('')
const courseId = ref('')

const terms = computed(() => store.DB.terms || [])
const courses = computed(() => (store.DB.courses || []).filter((c) => !termId.value || c.termId === termId.value))
const scopedHomeworks = computed(() =>
  (store.DB.homeworks || []).filter(
    (h) => (!termId.value || h.termId === termId.value) && (!courseId.value || h.courseId === courseId.value)
  )
)
const scopedIds = computed(() => scopedHomeworks.value.map((h) => h.id))
const effectiveIds = computed(() =>
  range.value === 'single'
    ? (scopedIds.value.includes(hwId.value) ? [hwId.value] : scopedIds.value.slice(0, 1))
    : scopedIds.value
)
watch(scopedIds, (ids) => {
  if (range.value === 'single' && ids.length && !ids.includes(hwId.value)) hwId.value = ids[0]
})

const states = [
  { key: 'on_time', label: '正常提交', tone: 'green', color: '#2C6A4B', countKey: 'onTime' },
  { key: 'late', label: '补交', tone: 'ochre', color: '#B07A22', countKey: 'late' },
  { key: 'missing', label: '未交', tone: 'red', color: '#C2452D', countKey: 'missing' }
]
// 未提交/未计分同样占用名单人次，但不落入三种计分状态；用中性色补齐整个圆。
const neutralState = { key: 'not_submitted', label: '未提交/未计分', tone: 'muted', color: '#C9C4B8' }

const summary = computed(() => store.statsSummary(effectiveIds.value))
const ledgers = computed(() => effectiveIds.value.map((id) => store.ledgerOf(id)))

const cards = computed(() => [
  { label: '名单人次', value: summary.value.total, note: '按范围口径累计', tone: 'default', state: 'all' },
  { label: '正常提交', value: summary.value.onTime, note: `${summary.value.onTimePct}% 人次`, tone: 'green', state: 'on_time' },
  { label: '补交', value: summary.value.late, note: `${summary.value.latePct}% 人次`, tone: 'ochre', state: 'late' },
  { label: '未交', value: summary.value.missing, note: `${summary.value.missingPct}% 人次`, tone: 'red', state: 'missing' },
  { label: '得分合计', value: summary.value.scoreSum, note: '按作业分值配置计分', tone: 'default', state: 'all' }
])

const legend = computed(() => {
  const total = summary.value.total
  const scored = states.reduce((n, s) => n + summary.value[s.countKey], 0)
  const notSubmitted = Math.max(0, total - scored)
  const pctOf = (value) => (total ? Math.round((value * 100) / total) : 0)
  return [
    ...states.map((s) => {
      const value = summary.value[s.countKey]
      return { ...s, value, pct: pctOf(value) }
    }),
    { ...neutralState, value: notSubmitted, pct: pctOf(notSubmitted) }
  ]
})

// 纯 SVG 扇形路径：不引入任何图表库。
function arcPath(start, end) {
  const cx = 70
  const cy = 70
  const r = 60
  const point = (a) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`
  const large = end - start > Math.PI ? 1 : 0
  return `M ${cx} ${cy} L ${point(start)} A ${r} ${r} 0 ${large} 1 ${point(end)} Z`
}

const pieSegments = computed(() => {
  // 唯一分母 = 名单人次（含未提交/未计分），与图例百分比和圆心数字保持一致。
  const denominator = summary.value.total
  if (!denominator) return []
  let angle = -Math.PI / 2
  return legend.value
    .filter((s) => s.value > 0)
    .map((s) => {
      const sweep = (s.value / denominator) * Math.PI * 2
      const segment = { ...s, full: s.value === denominator, path: arcPath(angle, angle + sweep) }
      angle += sweep
      return segment
    })
})

const BAR_HEIGHT = 132
const barGroups = computed(() =>
  ledgers.value.map((L, i) => {
    const id = effectiveIds.value[i]
    const hw = store.DB.homeworks.find((h) => h.id === id)
    return {
      id,
      label: hw ? hw.id : id,
      values: { on_time: L.onTime, late: L.late, missing: L.missing }
    }
  })
)
const maxBar = computed(() =>
  Math.max(1, ...barGroups.value.map((g) => Math.max(g.values.on_time, g.values.late, g.values.missing)))
)
function segHeight(value) {
  return `${Math.round((value / maxBar.value) * (BAR_HEIGHT - 12))}px`
}

function drill(state, hw) {
  const query = {
    hw: hw || (range.value === 'single' ? effectiveIds.value[0] || 'all' : 'all'),
    state: state || 'all'
  }
  if (termId.value) query.term = termId.value
  if (courseId.value) query.course = courseId.value
  router.push({ name: 't-list', query })
}

function go(name) {
  router.push({ name })
}

defineExpose({ legend, pieSegments, summary })
</script>

<style scoped>
.teacher-layout { display: flex; align-items: stretch; }
.teacher-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 8px 12px; background: var(--surface); color: var(--ink); font: inherit; font-size: 12px; }
.btn:hover { background: var(--ink); color: var(--sidebarText); }
.filter-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin: 20px 0 6px; }
.filter-item { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; }
.filter-item span { color: var(--muted); }
select { padding: 8px 10px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.kpi-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; margin: 14px 0 22px; }
.chart-grid { display: grid; grid-template-columns: minmax(0, 3fr) minmax(280px, 2fr); gap: 18px; align-items: start; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.card-head__meta { color: var(--muted); font-size: 12px; }
.chart-body { min-height: 230px; padding: 20px 18px; }
.bars { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 22px; }
.bar-group { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.bar-stack { display: flex; flex-direction: column-reverse; justify-content: flex-start; width: 34px; border-bottom: 2px solid var(--ink); }
.bar { width: 100%; min-height: 0; padding: 0; border: 1px solid var(--surface); cursor: pointer; }
.bar:hover { filter: brightness(0.85); }
.bar--green { background: var(--green); }
.bar--ochre { background: var(--ochre); }
.bar--red { background: var(--red); }
.bar-group__label { color: var(--inkSoft); font-size: 11px; }
.empty { color: var(--muted); font-size: 13px; }
.pie-body { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; }
.pie { width: 150px; height: 150px; }
.pie__bg { fill: var(--paper); stroke: var(--line); }
.pie__slice { cursor: pointer; stroke: var(--surface); stroke-width: 1.5; }
.pie__slice:hover { opacity: 0.82; }
.pie__total { fill: var(--ink); font-size: 18px; font-weight: 700; text-anchor: middle; }
.pie__unit { fill: var(--muted); font-size: 10px; text-anchor: middle; }
.legend { display: flex; flex-direction: column; gap: 6px; min-width: 140px; }
.legend__item { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); cursor: pointer; font: inherit; font-size: 12px; text-align: left; }
.legend__item:hover { border-color: var(--accent); }
.legend__item b { margin-left: auto; font-size: 13px; }
.legend__item small { color: var(--muted); }
.legend__swatch { width: 10px; height: 10px; }
.legend__swatch--green { background: var(--green); }
.legend__swatch--ochre { background: var(--ochre); }
.legend__swatch--red { background: var(--red); }
.legend__swatch--muted { background: #C9C4B8; }
.definition { margin-top: 18px; }
.def { width: 100%; border-collapse: collapse; font-size: 12px; }
.def th, .def td { padding: 10px 14px; border-bottom: 1px solid var(--line); text-align: left; }
.def th { color: var(--muted); font-weight: 600; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
@media (max-width: 1200px) { .chart-grid { grid-template-columns: minmax(0, 1fr); } .kpi-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 900px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
