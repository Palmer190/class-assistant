<template>
  <main class="admin-layout">
    <SideBar />
    <section class="admin-main">
      <PageHead
        kicker="ADMIN / 教师账号"
        title="教师账号管理"
        desc="后台直接添加或批量导入教师账号；开通后可在台账中对教师发送可编辑短信"
      />

      <div class="grid">
        <section class="card card-pad">
          <div class="section-label">直接添加教师</div>
          <form @submit.prevent="submitAdd">
            <label class="field"><span>工号</span><input v-model.trim="form.no" class="input mono" type="text" placeholder="如 T2026009"></label>
            <label class="field"><span>姓名</span><input v-model.trim="form.name" class="input" type="text" placeholder="教师姓名"></label>
            <label class="field"><span>手机号</span><input v-model.trim="form.phone" class="input mono" type="text" inputmode="numeric" placeholder="11 位手机号"></label>
            <label class="field"><span>初始密码</span><input v-model.trim="form.password" class="input mono" type="text" placeholder="至少 6 位"></label>
            <button type="submit" class="btn btn-primary btn-block">保存并开通</button>
          </form>
          <p class="hint">保存后账号状态为「已启用」，随后弹出短信确认框；取消则不产生短信记录。</p>
        </section>

        <section class="card card-pad">
          <div class="section-label">批量导入</div>
          <p class="hint">每行一位教师：<code class="mono">工号,姓名,手机号,密码</code>；自动跳过表头与空行。</p>
          <textarea v-model="batchText" class="input batch" rows="7" placeholder="T2026007,程予安,13800001234,cheng2026"></textarea>
          <button type="button" class="btn btn-primary btn-block" @click="importBatch">批量导入教师</button>
        </section>
      </div>

      <section class="card">
        <div class="card-head">
          <h2>教师账号台账</h2>
          <span class="muted">共 {{ store.DB.teachers.length }} 人 · 已启用 {{ kpis.active }} 人</span>
        </div>
        <div class="table-scroll">
          <table class="reg">
            <thead>
              <tr><th>工号</th><th>姓名</th><th>手机号</th><th>密码</th><th>来源</th><th>状态</th><th>操作</th></tr>
            </thead>
            <tbody>
              <tr v-for="t in store.DB.teachers" :key="t.id">
                <td class="mono">{{ t.no }}</td>
                <td><b>{{ t.name }}</b></td>
                <td class="mono">{{ maskPhone(t.phone) }}</td>
                <td class="mono muted">{{ maskPwd(t.password) }}</td>
                <td class="muted small">{{ t.source }}</td>
                <td><span class="tstatus" :class="`tstatus--${t.status}`">{{ statusLabel(t.status) }}</span></td>
                <td class="row-actions">
                  <button v-if="t.status === 'active'" type="button" class="btn btn-sm" @click="openNotify(t)">通知</button>
                  <span v-else class="muted small">{{ t.status === 'pending' ? '待审核' : '未通过' }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <Modal v-model="smsOpen" :title="`发送短信通知 · ${smsTitle}`">
        <p class="modal-meta">接收人：<b>{{ smsTarget?.name }}</b> · 手机号：<span class="mono">{{ maskPhone(smsTarget?.phone) }}</span></p>
        <p class="modal-note">系统已生成默认短信，发送前可编辑。确认发送写入一条短信记录；取消不产生记录。关闭（×）视为放弃本次操作：账号状态不变，也不产生记录。</p>
        <label class="field">
          <span>短信内容（可编辑）</span>
          <textarea v-model="smsText" class="input" rows="5"></textarea>
        </label>
        <template #footer>
          <button type="button" class="btn" @click="cancelSms">取消</button>
          <button type="button" class="btn btn-primary" @click="confirmSms">确认发送</button>
        </template>
      </Modal>
    </section>
  </main>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useAppStore } from '../../stores/index.js'
import { buildSms } from '../../utils/sms.js'
import { maskPhone, maskPwd, validTeacherNo, validPhone, validPwd } from '../../utils/ids.js'
import { SPEC } from '../../data/seed.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import Modal from '../../components/Modal.vue'

const store = useAppStore()
const kpis = computed(() => store.kpis)
function statusLabel(status) {
  return SPEC.enums.teacherStatus[status] || status
}

const form = reactive({ no: '', name: '', phone: '', password: 'demo1234' })
const batchText = ref('')

// 短信确认弹窗：直接添加 / 台账通知共用，内容与标题按场景预填。
const smsOpen = ref(false)
const smsKind = ref('')
const smsTarget = ref(null)
const smsText = ref('')
const draft = ref(null)
const smsTitle = computed(() => SPEC.enums.smsType.direct)

function resetForm() {
  form.no = ''
  form.name = ''
  form.phone = ''
  form.password = 'demo1234'
}

function submitAdd() {
  const no = String(form.no).trim()
  const name = String(form.name).trim()
  const phone = String(form.phone).trim()
  const password = String(form.password)
  if (!validTeacherNo(no)) return void (store.toast = '工号格式应为 T 加 4~8 位数字')
  if (!name) return void (store.toast = '请填写姓名')
  if (!validPhone(phone)) return void (store.toast = '手机号应为 11 位数字')
  if (!validPwd(password)) return void (store.toast = '初始密码至少 6 位')
  if (store.DB.teachers.some((t) => t.no === no || t.id === no)) return void (store.toast = '该工号已存在')

  draft.value = { no, name, phone, password }
  smsKind.value = 'add'
  smsTarget.value = { name, phone }
  smsText.value = buildSms('direct', { no, password }).content
  smsOpen.value = true
}

function openNotify(teacher) {
  draft.value = null
  smsKind.value = 'notify'
  smsTarget.value = teacher
  smsText.value = buildSms('direct', { no: teacher.no, password: teacher.password }).content
  smsOpen.value = true
}

function confirmSms() {
  if (smsKind.value === 'add') {
    store.addTeacher(draft.value, smsText.value, true)
    resetForm()
  } else if (smsKind.value === 'notify') {
    store.notifyTeacher(smsTarget.value.id, smsText.value)
  }
  closeSms()
}

function cancelSms() {
  // 直接添加取消仍开通账号（口头告知场景），但不生成短信记录。
  if (smsKind.value === 'add') {
    store.addTeacher(draft.value, smsText.value, false)
    resetForm()
  }
  closeSms()
}

function closeSms() {
  smsOpen.value = false
  draft.value = null
  smsTarget.value = null
}

function importBatch() {
  const result = store.batchImport(batchText.value)
  if (result.ok > 0) batchText.value = ''
}
</script>

<style scoped>
.admin-layout { display: flex; align-items: stretch; }
.admin-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin: 22px 0; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-pad { padding: 20px; }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.section-label { margin-bottom: 14px; color: var(--accent); font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; }
.field { display: block; margin-bottom: 14px; font-size: 13px; }
.field span { display: block; margin-bottom: 6px; font-weight: 600; }
.input { width: 100%; padding: 9px 10px; border: 1px solid var(--line); background: #fff; color: var(--ink); font: inherit; font-size: 13px; resize: vertical; }
.batch { font-family: "DM Mono", "JetBrains Mono", monospace; font-size: 12px; }
.hint { margin: 12px 0 0; color: var(--muted); font-size: 12px; line-height: 1.7; }
.table-scroll { overflow-x: auto; }
.reg { width: 100%; border-collapse: collapse; font-size: 13px; }
.reg th, .reg td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: left; }
.reg th { background: var(--paper); color: var(--inkSoft); font-size: 12px; font-weight: 600; white-space: nowrap; }
.reg tbody tr:hover { background: var(--paper); }
.row-actions { white-space: nowrap; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 9px 14px; font: inherit; font-size: 13px; }
.btn-sm { padding: 5px 10px; font-size: 12px; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.btn-block { display: block; width: 100%; }
.modal-meta { margin: 0 0 10px; font-size: 13px; line-height: 1.8; }
.modal-note { margin: 0 0 14px; color: var(--muted); font-size: 12px; line-height: 1.7; }
.tstatus { font-size: 12px; white-space: nowrap; }
.tstatus--active { color: var(--green); }
.tstatus--pending { color: var(--ochre); }
.tstatus--rejected { color: var(--red); }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
.small { font-size: 12px; }
@media (max-width: 1000px) { .grid { grid-template-columns: 1fr; } }
</style>
