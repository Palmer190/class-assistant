<template>
  <main class="admin-layout">
    <SideBar />
    <section class="admin-main">
      <PageHead
        kicker="ADMIN / 短信记录"
        title="短信通知记录"
        desc="教师注册审核结果、后台账号通知与密码重置的短信留痕；可逐条删除"
      />

      <section class="card">
        <div class="card-head">
          <h2>发送记录</h2>
          <span class="muted">共 {{ store.DB.smsLog.length }} 条 · 原型仅展示内容，不真实发送</span>
        </div>
        <div class="table-scroll">
          <table class="reg">
            <thead>
              <tr><th>#</th><th>编号</th><th>类型</th><th>接收人</th><th>手机号</th><th>短信内容</th><th>发送时间</th><th>状态</th><th>操作</th></tr>
            </thead>
            <tbody>
              <tr v-for="(record, i) in store.DB.smsLog" :key="record.id">
                <td class="mono muted">{{ String(i + 1).padStart(2, '0') }}</td>
                <td class="mono">{{ record.id }}</td>
                <td>{{ typeLabel(record.type) }}</td>
                <td><b>{{ record.teacher || '—' }}</b></td>
                <td class="mono">{{ maskPhone(record.to) }}</td>
                <td class="content">{{ record.content }}</td>
                <td class="mono muted">{{ record.time }}</td>
                <td class="muted small">{{ record.status || '已发送' }}</td>
                <td class="row-actions">
                  <button type="button" class="btn btn-sm btn-danger" @click="store.deleteSms(record.id)">删除</button>
                </td>
              </tr>
              <tr v-if="!store.DB.smsLog.length"><td class="empty" colspan="9">暂无短信记录</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>
  </main>
</template>

<script setup>
import { useAppStore } from '../../stores/index.js'
import { maskPhone } from '../../utils/ids.js'
import { SPEC } from '../../data/seed.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'

const store = useAppStore()
function typeLabel(type) {
  return SPEC.enums.smsType[type] || type
}
</script>

<style scoped>
.admin-layout { display: flex; align-items: stretch; }
.admin-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.table-scroll { overflow-x: auto; }
.reg { width: 100%; border-collapse: collapse; font-size: 13px; }
.reg th, .reg td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
.reg th { background: var(--paper); color: var(--ink-soft); font-size: 12px; font-weight: 600; white-space: nowrap; }
.reg tbody tr:hover { background: var(--paper); }
.row-actions { white-space: nowrap; }
.content { min-width: 320px; max-width: 460px; line-height: 1.7; color: var(--ink-soft); }
.empty { padding: 28px; color: var(--muted); text-align: center; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 9px 14px; font: inherit; font-size: 13px; }
.btn-sm { padding: 5px 10px; font-size: 12px; }
.btn-danger { background: var(--red); border-color: var(--red); color: #fff; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
.small { font-size: 12px; }
</style>
