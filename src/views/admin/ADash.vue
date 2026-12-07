<template>
  <main class="admin-layout">
    <SideBar />
    <section class="admin-main">
      <PageHead
        kicker="ADMIN / 管理后台"
        title="管理员总览"
        desc="教师账号治理、注册审核、学生密码管理与短信通知留痕"
      >
        <template #actions>
          <button type="button" class="btn btn-primary" @click="go('/a-requests')">去审核（{{ store.pendingCount }}）</button>
        </template>
      </PageHead>

      <div class="kpi-grid">
        <KpiCard label="待审核教师" :value="store.kpis.pending" note="注册申请等待处理" tone="red" @click="go('/a-requests')" />
        <KpiCard label="已启用教师" :value="store.kpis.active" note="可凭工号登录" tone="green" @click="go('/a-teachers')" />
        <KpiCard label="名单人次" :value="store.kpis.roster" note="按课程名单累计" @click="go('/a-passwords')" />
        <KpiCard label="短信记录" :value="store.kpis.sms" note="审核与账号通知留痕" tone="ochre" @click="go('/a-sms')" />
      </div>

      <section class="card readonly">
        <div class="card-head">
          <h2>HW-03 台账与统计摘要</h2>
          <span class="readonly-tag">管理员评审只读</span>
        </div>
        <p class="notice">以下为「{{ hwName }}」的只读台账视图；管理员不在本科目编辑提交记录或分数。</p>
        <div class="summary-grid">
          <div v-for="item in summaries" :key="item.label" class="summary-item">
            <span class="summary-label">{{ item.label }}</span>
            <b class="mono">{{ item.value }}</b>
          </div>
        </div>
        <div class="table-scroll">
          <LedgerTable :rows="ledger.rows" />
        </div>
        <p class="footnote">
          统计摘要：名单 {{ stats.total }} · 正常 {{ stats.onTime }} · 补交 {{ stats.late }} ·
          未交 {{ stats.missing }} · 得分合计 {{ stats.scoreSum }}（只读，无编辑入口）
        </p>
      </section>
    </section>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import KpiCard from '../../components/KpiCard.vue'
import LedgerTable from '../../components/LedgerTable.vue'

const store = useAppStore()
const router = useRouter()

// FR: 管理员评审只读——只读取 ledgerOf / statsSummary，不写回任何数据。
const ledger = computed(() => store.ledgerOf('HW-03'))
const stats = computed(() => store.statsSummary(['HW-03']))
const hwName = computed(() => store.DB.homeworks.find((h) => h.id === 'HW-03')?.name || 'HW-03')
const summaries = computed(() => [
  { label: '名单人数', value: ledger.value.total },
  { label: '正常提交', value: ledger.value.onTime },
  { label: '补交', value: ledger.value.late },
  { label: '未交', value: ledger.value.missing },
  { label: '得分合计', value: stats.value.scoreSum }
])

function go(path) {
  if (router) router.push(path)
  else window.location.assign(path)
}
</script>

<style scoped>
.admin-layout { display: flex; align-items: stretch; }
.admin-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin: 22px 0; }
.card { margin-top: 18px; border: 1px solid var(--line); background: var(--surface); }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.readonly-tag { padding: 2px 8px; border: 1px solid var(--muted); color: var(--muted); font-size: 11px; }
.notice { margin: 0; padding: 12px 18px; background: var(--paper); color: var(--inkSoft); font-size: 12px; line-height: 1.7; }
.summary-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; padding: 16px 18px; }
.summary-item { display: flex; flex-direction: column; gap: 4px; padding: 10px 12px; border: 1px solid var(--line); background: var(--paper); }
.summary-label { color: var(--muted); font-size: 12px; }
.summary-item b { font-size: 20px; }
.table-scroll { overflow-x: auto; padding: 0 18px 14px; }
.footnote { margin: 0; padding: 12px 18px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 9px 14px; font: inherit; font-size: 13px; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
@media (max-width: 1000px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
