<template>
  <main class="teacher-layout">
    <SideBar />
    <section class="teacher-main">
      <PageHead
        kicker="TEACHER / 作业管理"
        title="作业管理"
        desc="任意学期、课程与作业查询；状态印章、应交/已交、关闭留痕与关闭操作同页"
      >
        <template #actions>
          <button type="button" class="icon-btn" data-act="clock" @click="toggleClock">
            演示时钟：{{ clockLabel }}（点击切换）
          </button>
          <button type="button" class="icon-btn" data-act="setup" @click="go('t-setup')">新建作业配置</button>
        </template>
      </PageHead>

      <p class="clock-note">
        演示时钟 now = {{ clockTimes.now }}（基线）/ after = {{ clockTimes.after }}。
        「模拟到时关闭」直接写入显式关闭终态；切换时钟用于复核未开始 / 进行中的判定。
      </p>

      <div class="scope-bar"><ScopeFilter v-model="scope" /></div>

      <section class="card">
        <div class="card-head">
          <h2>作业登记册 · {{ rows.length }} 项</h2>
          <span class="muted">焦点作业 {{ focusId }} · 状态按当前演示时钟判定</span>
        </div>
        <div class="table-scroll">
          <table class="reg">
            <thead>
              <tr>
                <th>#</th><th>作业</th><th>学期 / 课程</th><th>开放 → 关闭</th>
                <th>状态</th><th>应交 / 已交</th><th>提交窗口</th><th>关闭留痕</th><th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, i) in rows" :key="row.hw.id" :data-hw="row.hw.id">
                <td class="mono muted">{{ String(i + 1).padStart(2, '0') }}</td>
                <td>
                  <b>{{ row.hw.name }}</b>
                  <span class="sub mono">{{ row.hw.id }} · 第{{ row.hw.seq }}次</span>
                </td>
                <td class="small">{{ termLabel(row.hw.termId) }} / {{ courseName(row.hw.courseId) }}</td>
                <td class="mono small">{{ row.hw.openAt }} → {{ row.hw.closeAt }}</td>
                <td><StatusBadge :state="row.status" /></td>
                <td class="mono">{{ rosterOf(row.hw).length }} / {{ row.ledger.submitted }}</td>
                <td class="small">{{ row.canSubmit ? '可提交' : '不可提交' }}</td>
                <td class="small muted">{{ closeTrace(row.hw) }}</td>
                <td class="row-actions">
                  <button type="button" class="btn btn-sm" data-act="close-manual" :disabled="row.closed" @click="closeIt(row.hw, 'manual')">手动关闭</button>
                  <button type="button" class="btn btn-sm" data-act="close-auto" :disabled="row.closed" @click="closeIt(row.hw, 'auto')">模拟到时关闭</button>
                  <button type="button" class="btn btn-sm" data-act="focus" :disabled="focusId === row.hw.id" @click="setFocus(row.hw)">设为本次</button>
                  <button type="button" class="btn btn-sm" data-act="config" @click="config(row.hw)">配置</button>
                </td>
              </tr>
              <tr v-if="!rows.length"><td class="empty" colspan="9">当前筛选下暂无作业</td></tr>
            </tbody>
          </table>
        </div>
        <p class="footnote">
          状态共四种：未开始 / 进行中 / 已关闭·手动 / 已关闭·自动；关闭为终态，关闭时间与来源均留痕。
        </p>
      </section>
    </section>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import { SPEC } from '../../data/seed.js'
import { CLOCKS, canSubmit, hwStatus } from '../../utils/status.js'
import { resolveRoster } from '../../utils/scores.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import ScopeFilter from '../../components/ScopeFilter.vue'
import StatusBadge from '../../components/StatusBadge.vue'

const store = useAppStore()
const router = useRouter()

const scope = ref({ term: '', course: '', hw: 'all' })
const clockTimes = CLOCKS
const clock = ref(store.S?.clock === 'after' ? 'after' : 'now')
const clockLabel = computed(() => (clock.value === 'after' ? 'after（关闭后）' : 'now（演示基线）'))

function toggleClock() {
  clock.value = clock.value === 'now' ? 'after' : 'now'
  if (store.S) store.S.clock = clock.value
}

const homeworks = computed(() => {
  let list = store.DB.homeworks || []
  const { term, course, hw } = scope.value
  if (term) list = list.filter((h) => h.termId === term)
  if (course) list = list.filter((h) => h.courseId === course)
  if (hw && hw !== 'all') list = list.filter((h) => h.id === hw)
  return list
})

const rows = computed(() =>
  homeworks.value.map((hw) => {
    const ledger = store.ledgerOf(hw.id)
    return {
      hw,
      ledger,
      status: hwStatus(hw, clock.value),
      canSubmit: canSubmit(hw, clock.value, hw.allowLate),
      closed: hw.status === 'closed_manual' || hw.status === 'closed_auto'
    }
  })
)

const focusId = computed(() => store.DB.focusWorkId || 'HW-03')

function termLabel(termId) {
  const t = store.DB.terms.find((x) => x.id === termId)
  return t ? (t.label || t.name) : '—'
}
function courseName(courseId) {
  return store.DB.courses.find((c) => c.id === courseId)?.name || '—'
}
function rosterOf(hw) {
  return resolveRoster(hw, store.DB)
}
function closeTrace(hw) {
  if (!hw.closeMode) return '—'
  const mode = SPEC.enums.closeMode[hw.closeMode] || hw.closeMode
  return `${mode} · ${hw.closedAt || '—'}`
}

function closeIt(hw, mode) {
  store.closeHomework(hw.id, mode)
}
function setFocus(hw) {
  store.DB.focusWorkId = hw.id
  store.toast = `已将 ${hw.id} 设为本次作业`
}
function config(hw) {
  if (!router) return
  router.push({
    name: 't-setup',
    query: { hw: hw.id, term: hw.termId, course: hw.courseId }
  })
}
function go(name) {
  if (router) router.push({ name })
  else window.location.assign(`/${name}`)
}
</script>

<style scoped>
.teacher-layout { display: flex; align-items: stretch; }
.teacher-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.icon-btn {
  display: inline-flex; align-items: center; gap: 6px; padding: 8px 10px;
  border: 1px solid var(--ink); background: var(--surface); color: var(--ink);
  font: inherit; font-size: 12px; cursor: pointer;
}
.icon-btn:hover { background: var(--ink); color: var(--sidebarText); }
.clock-note { margin: 14px 0 0; padding: 10px 14px; border-left: 3px solid var(--accent); background: var(--paper); color: var(--inkSoft); font-size: 12px; line-height: 1.7; }
.scope-bar { margin-top: 12px; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.table-scroll { overflow-x: auto; }
.reg { width: 100%; border-collapse: collapse; font-size: 13px; }
.reg th, .reg td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: left; }
.reg th { background: var(--paper); color: var(--inkSoft); font-size: 12px; font-weight: 600; white-space: nowrap; }
.reg tbody tr:hover { background: var(--paper); }
.sub { display: block; margin-top: 3px; color: var(--muted); font-size: 11px; }
.row-actions { white-space: nowrap; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 9px 14px; background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
.btn-sm { padding: 5px 9px; margin-right: 6px; font-size: 12px; }
.empty { padding: 28px; color: var(--muted); text-align: center; }
.footnote { margin: 0; padding: 12px 18px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.small { font-size: 12px; }
.muted { color: var(--muted); }
</style>
