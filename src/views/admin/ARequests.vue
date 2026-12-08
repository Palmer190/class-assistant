<template>
  <main class="admin-layout">
    <SideBar />
    <section class="admin-main">
      <PageHead
        kicker="ADMIN / 注册审核"
        title="教师注册审核"
        desc="批准或驳回教师注册申请；仅「确认发送」写入短信记录，取消则不产生记录"
      />

      <section class="card">
        <div class="card-head">
          <h2>注册申请列表</h2>
          <span class="muted">共 {{ applications.length }} 条 · 待审核 {{ store.pendingCount }} 条</span>
        </div>
        <div class="table-scroll">
          <table class="reg">
            <thead>
              <tr>
                <th>#</th><th>工号</th><th>姓名</th><th>手机号</th><th>初始密码</th>
                <th>提交时间</th><th>状态</th><th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(t, i) in applications" :key="t.id">
                <td class="mono muted">{{ String(i + 1).padStart(2, '0') }}</td>
                <td class="mono">{{ t.no }}</td>
                <td><b>{{ t.name }}</b></td>
                <td class="mono">{{ maskPhone(t.phone) }}</td>
                <td class="mono muted">{{ maskPwd(t.password) }}</td>
                <td class="mono muted">{{ t.appliedAt }}</td>
                <td><span class="tstatus" :class="`tstatus--${t.status}`">{{ statusLabel(t.status) }}</span></td>
                <td class="row-actions">
                  <template v-if="t.status === 'pending'">
                    <button type="button" class="btn btn-sm" @click="openApprove(t)">批准</button>
                    <button type="button" class="btn btn-sm btn-danger" @click="openReject(t)">驳回</button>
                  </template>
                  <span v-else class="muted small">{{ t.status === 'rejected' ? `原因：${t.reason || '—'}` : '已完成' }}</span>
                </td>
              </tr>
              <tr v-if="!applications.length">
                <td class="empty" colspan="8">暂无注册申请</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <p class="notice">
        <b>短信口径：</b>通过 —— 登录号=工号、初始密码=工号（默认文案发送前可编辑）；不通过 —— 说明驳回原因。
        确认发送产生一条短信记录；取消仅开通账号、不产生记录。
      </p>

      <Modal v-model="smsOpen" :title="`发送短信通知 · ${smsTitle}`">
        <p class="modal-meta">接收人：<b>{{ smsTarget?.name }}</b> · 手机号：<span class="mono">{{ maskPhone(smsTarget?.phone) }}</span></p>
        <p class="muted small">关闭（×）视为放弃本次操作：账号状态不变，也不产生短信记录。</p>
        <label class="field">
          <span>短信内容（可编辑）</span>
          <textarea v-model="smsText" class="input" rows="5"></textarea>
        </label>
        <template #footer>
          <button type="button" class="btn" @click="cancelSms">取消</button>
          <button type="button" class="btn btn-primary" @click="confirmSms">确认发送</button>
        </template>
      </Modal>

      <Modal v-model="rejectOpen" title="驳回注册申请">
        <p class="modal-meta">将驳回 <b>{{ rejectTarget?.name }}</b>（{{ rejectTarget?.no }}），系统将以短信告知原因。</p>
        <label class="field">
          <span>驳回原因（必填）</span>
          <textarea v-model="rejectReason" class="input" rows="3" placeholder="请填写驳回原因"></textarea>
        </label>
        <template #footer>
          <button type="button" class="btn" @click="rejectOpen = false">取消</button>
          <button type="button" class="btn btn-danger" @click="confirmReject">确认驳回</button>
        </template>
      </Modal>
    </section>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../stores/index.js'
import { buildSms } from '../../utils/sms.js'
import { maskPhone, maskPwd } from '../../utils/ids.js'
import { SPEC } from '../../data/seed.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import Modal from '../../components/Modal.vue'

const store = useAppStore()
const applications = computed(() => store.DB.teachers.filter((t) => String(t.source).includes('教师注册')))
function statusLabel(status) {
  return SPEC.enums.teacherStatus[status] || status
}

// 批准：先弹可编辑短信确认框；确认/取消分别以 send=true / false 调用 store。
const smsOpen = ref(false)
const smsTarget = ref(null)
const smsText = ref('')
const smsTitle = computed(() => SPEC.enums.smsType.approve)

function openApprove(teacher) {
  smsTarget.value = teacher
  smsText.value = buildSms('approve', { no: teacher.no }).content
  smsOpen.value = true
}
function confirmSms() {
  const teacher = smsTarget.value
  if (!teacher) return
  store.approveTeacher(teacher.id, smsText.value, true)
  smsOpen.value = false
}
function cancelSms() {
  const teacher = smsTarget.value
  if (teacher) store.approveTeacher(teacher.id, smsText.value, false)
  smsOpen.value = false
}

// 驳回：原因必填，确认后由 store 生成一条 reject 短信记录。
const rejectOpen = ref(false)
const rejectTarget = ref(null)
const rejectReason = ref('')
function openReject(teacher) {
  rejectTarget.value = teacher
  rejectReason.value = ''
  rejectOpen.value = true
}
function confirmReject() {
  const reason = rejectReason.value.trim()
  if (!reason) {
    store.toast = '请填写驳回原因'
    return
  }
  store.rejectTeacher(rejectTarget.value.id, reason)
  rejectOpen.value = false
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
.reg th, .reg td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: left; }
.reg th { background: var(--paper); color: var(--inkSoft); font-size: 12px; font-weight: 600; white-space: nowrap; }
.reg tbody tr:hover { background: var(--paper); }
.row-actions { white-space: nowrap; }
.empty { padding: 28px; color: var(--muted); text-align: center; }
.notice { margin: 18px 0 0; padding: 12px 14px; border-left: 3px solid var(--accent); background: var(--paper); font-size: 12px; line-height: 1.8; }
.tstatus { font-size: 12px; white-space: nowrap; }
.tstatus--active { color: var(--green); }
.tstatus--pending { color: var(--ochre); }
.tstatus--rejected { color: var(--red); }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 9px 14px; font: inherit; font-size: 13px; }
.btn-sm { padding: 5px 10px; font-size: 12px; margin-right: 6px; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.btn-danger { background: var(--red); border-color: var(--red); color: #fff; }
.modal-meta { margin: 0 0 14px; font-size: 13px; line-height: 1.8; }
.field { display: block; font-size: 13px; }
.field span { display: block; margin-bottom: 6px; font-weight: 600; }
.input { width: 100%; padding: 9px 10px; border: 1px solid var(--line); background: #fff; color: var(--ink); font: inherit; font-size: 13px; resize: vertical; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
.small { font-size: 12px; }
</style>
