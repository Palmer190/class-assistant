<template>
  <main class="student-layout">
    <SideBar />
    <section class="student-main">
      <PageHead
        kicker="STUDENT / 我的成绩"
        title="我的成绩"
        desc="按作业汇总得分；正常 +10 / 补交 +5 / 未交 -10，未交扣分计入合计"
      >
        <template #actions>
          <button type="button" class="icon-btn" data-act="home" @click="go('s-home')">作业中心</button>
          <button type="button" class="icon-btn" data-act="profile" @click="go('s-profile')">个人中心</button>
        </template>
      </PageHead>

      <section class="card total-card">
        <div>
          <p class="total-label">合计得分</p>
          <p class="total-value mono" data-act="total">{{ total }} 分</p>
        </div>
        <p class="total-note">含未交（已扣分）的负分项；尚未开始的作业不计分。</p>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>作业得分明细</h2>
          <span class="muted">{{ items.length }} 项</span>
        </div>
        <div class="table-scroll">
          <table class="reg">
            <thead>
              <tr><th>#</th><th>作业</th><th>学期 / 课程</th><th>我的提交</th><th>得分</th></tr>
            </thead>
            <tbody>
              <tr v-for="(item, i) in items" :key="item.hw.id">
                <td class="mono muted">{{ String(i + 1).padStart(2, '0') }}</td>
                <td><b>{{ item.hw.name }}</b><span class="sub mono">{{ item.hw.id }}</span></td>
                <td class="small">{{ termLabel(item.hw.termId) }} / {{ courseName(item.hw.courseId) }}</td>
                <td><StatusBadge :state="item.kind" /></td>
                <td class="mono score">{{ item.score ? `${item.score > 0 ? '+' : ''}${item.score}` : '—' }}</td>
              </tr>
              <tr v-if="!items.length"><td class="empty" colspan="5">暂无成绩记录</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section v-if="missingItems.length" class="card">
        <div class="card-head">
          <h2>未交作业 · 去补交</h2>
          <span class="muted">{{ missingItems.length }} 项（已扣 {{ missingDeduction }} 分）</span>
        </div>
        <ul class="missing-list">
          <li v-for="item in missingItems" :key="item.hw.id">
            <span>{{ item.hw.name }}</span>
            <span class="mono muted">{{ item.hw.id }}</span>
            <a
              class="makeup-link"
              data-act="go-makeup"
              :href="'/s-detail?hw=' + item.hw.id"
              @click.prevent="open(item.hw)"
            >去补交</a>
          </li>
        </ul>
      </section>
      <Toast />
    </section>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import { scoreOf, resolveRoster } from '../../utils/scores.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import StatusBadge from '../../components/StatusBadge.vue'
import Toast from '../../components/Toast.vue'

const store = useAppStore()
const router = useRouter()
const me = computed(() => store.S || {})

const items = computed(() =>
  (store.DB.homeworks || [])
    .filter((hw) => {
      const inRoster = resolveRoster(hw, store.DB).includes(me.value.id)
      const hasSub = !!((store.DB.submissions[hw.id] || {})[me.value.id])
      return inRoster || hasSub
    })
    .map((hw) => {
      const sub = (store.DB.submissions[hw.id] || {})[me.value.id]
      const closed = hw.status === 'closed_manual' || hw.status === 'closed_auto'
      const kind = sub ? sub.state : (closed ? 'missing' : 'not_submitted')
      return { hw, kind, score: scoreOf(kind, hw) }
    })
)
const total = computed(() => items.value.reduce((n, item) => n + item.score, 0))
const missingItems = computed(() => items.value.filter((item) => item.kind === 'missing'))
const missingPenalty = computed(() => missingItems.value.reduce((n, item) => n + item.score, 0))
const missingDeduction = computed(() => Math.abs(missingPenalty.value))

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
.card { margin-top: 16px; border: 1px solid var(--line); background: var(--surface); }
.total-card { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 18px; }
.total-label { margin: 0 0 6px; color: var(--muted); font-size: 12px; }
.total-value { margin: 0; color: var(--accent); font-size: 30px; font-weight: 600; }
.total-note { margin: 0; color: var(--muted); font-size: 12px; }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.table-scroll { overflow-x: auto; }
.reg { width: 100%; border-collapse: collapse; font-size: 13px; }
.reg th, .reg td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: left; }
.reg th { background: var(--paper); color: var(--inkSoft); font-size: 12px; font-weight: 600; white-space: nowrap; }
.sub { display: block; margin-top: 3px; color: var(--muted); font-size: 11px; }
.score { color: var(--accent); font-weight: 600; }
.missing-list { margin: 0; padding: 0 18px; list-style: none; }
.missing-list li { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px dashed var(--line); font-size: 13px; }
.missing-list li:last-child { border-bottom: 0; }
.missing-list li > span:first-child { flex: 1; }
.makeup-link { padding: 5px 10px; border: 1px solid var(--accent); color: var(--accent); font-size: 12px; text-decoration: none; }
.makeup-link:hover { background: var(--accent); color: var(--surface); }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.small { font-size: 12px; }
.muted { color: var(--muted); }
.empty { padding: 28px; color: var(--muted); text-align: center; }
</style>
