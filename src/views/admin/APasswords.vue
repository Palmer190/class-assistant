<template>
  <main class="admin-layout">
    <SideBar />
    <section class="admin-main">
      <PageHead
        kicker="ADMIN / 学生密码"
        title="学生密码管理"
        desc="按学期与课程名单查看学生，重置为学号缺省密码或设置特定密码（至少 6 位）"
      />

      <div class="filter-bar">
        <label class="filter-item">
          <span>学期</span>
          <select v-model="termId" @change="onTermChange">
            <option value="">全部学期</option>
            <option v-for="term in store.DB.terms" :key="term.id" :value="term.id">{{ term.label || term.name }}</option>
          </select>
        </label>
        <label class="filter-item">
          <span>课程名单</span>
          <select v-model="courseId">
            <option value="">请选择课程</option>
            <option v-for="course in courses" :key="course.id" :value="course.id">{{ course.name }}（{{ course.code }}）</option>
          </select>
        </label>
        <span class="chip">{{ rows.length }} 人</span>
      </div>

      <p class="notice">缺省规则：<b>学生缺省密码 = 本人学号</b>。管理员每次重置或设置特定密码均会生成一条短信留痕。</p>

      <section class="card">
        <div class="card-head">
          <h2>{{ currentCourse?.name || '课程名单' }} · 学生密码台账</h2>
          <span class="muted">点击重置为学号 / 设置特定密码</span>
        </div>
        <div class="table-scroll">
          <table class="reg">
            <thead>
              <tr><th>#</th><th>姓名</th><th>学号</th><th>班级</th><th>当前密码</th><th>更新时间</th><th>更新人</th><th>操作</th></tr>
            </thead>
            <tbody>
              <tr v-for="(student, i) in rows" :key="student.id">
                <td class="mono muted">{{ String(i + 1).padStart(2, '0') }}</td>
                <td><b>{{ student.name }}</b></td>
                <td class="mono">{{ student.no }}</td>
                <td>{{ student.cls }}</td>
                <td class="mono muted">{{ maskPwd(passwordOf(student).current) }}</td>
                <td class="mono muted">{{ passwordOf(student).updatedAt || '—' }}</td>
                <td class="muted small">{{ passwordOf(student).updatedBy || '系统默认' }}</td>
                <td class="row-actions">
                  <button type="button" class="btn btn-sm" @click="resetToNo(student)">重置为学号</button>
                  <button type="button" class="btn btn-sm" @click="openCustom(student)">设置特定密码</button>
                </td>
              </tr>
              <tr v-if="!rows.length"><td class="empty" colspan="8">该课程暂无学生名单</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <Modal v-model="customOpen" title="设置特定密码">
        <p class="modal-meta">为 <b>{{ customTarget?.name }}</b>（{{ customTarget?.no }}）设置特定登录密码。</p>
        <label class="field">
          <span>新密码（至少 6 位）</span>
          <input v-model="customPwd" class="input mono" type="text" placeholder="输入新密码">
        </label>
        <template #footer>
          <button type="button" class="btn" @click="customOpen = false">取消</button>
          <button type="button" class="btn btn-primary" @click="saveCustom">保存密码</button>
        </template>
      </Modal>
    </section>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../stores/index.js'
import { maskPwd, validPwd } from '../../utils/ids.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import Modal from '../../components/Modal.vue'

const store = useAppStore()
const termId = ref(store.DB.terms[0]?.id || '')
const courseId = ref(store.DB.courses.find((c) => c.termId === termId.value)?.id || '')

const courses = computed(() => store.DB.courses.filter((c) => !termId.value || c.termId === termId.value))
const currentCourse = computed(() => store.DB.courses.find((c) => c.id === courseId.value))
const rows = computed(() =>
  (store.DB.courseRosters[courseId.value] || [])
    .map((id) => store.DB.students.find((s) => s.id === id))
    .filter(Boolean)
)

function onTermChange() {
  if (!courses.value.some((c) => c.id === courseId.value)) {
    courseId.value = courses.value[0]?.id || ''
  }
}
function passwordOf(student) {
  return store.DB.studentPasswords[student.id] || {}
}

// FR-11：notify 仅影响 toast 文案，store 始终生成 reset 短信记录。
function resetToNo(student) {
  store.resetStudentPwd(student.id, student.no, false)
}

const customOpen = ref(false)
const customTarget = ref(null)
const customPwd = ref('')
function openCustom(student) {
  customTarget.value = student
  customPwd.value = ''
  customOpen.value = true
}
function saveCustom() {
  if (!validPwd(customPwd.value)) {
    store.toast = '新密码至少 6 位'
    return
  }
  store.resetStudentPwd(customTarget.value.id, customPwd.value, true)
  customOpen.value = false
}
</script>

<style scoped>
.admin-layout { display: flex; align-items: stretch; }
.admin-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.filter-bar { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 14px; margin: 22px 0 14px; }
.filter-item { display: inline-flex; flex-direction: column; gap: 6px; font-size: 13px; }
.filter-item span { color: var(--muted); }
select { min-width: 200px; padding: 8px 10px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.chip { padding: 6px 10px; border: 1px solid var(--line); background: var(--surface); color: var(--accent); font-size: 12px; }
.notice { margin: 0 0 18px; padding: 10px 12px; border-left: 3px solid var(--accent); background: var(--paper); font-size: 12px; line-height: 1.7; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.table-scroll { overflow-x: auto; }
.reg { width: 100%; border-collapse: collapse; font-size: 13px; }
.reg th, .reg td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: left; }
.reg th { background: var(--paper); color: var(--ink-soft); font-size: 12px; font-weight: 600; white-space: nowrap; }
.reg tbody tr:hover { background: var(--paper); }
.row-actions { white-space: nowrap; }
.empty { padding: 28px; color: var(--muted); text-align: center; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 9px 14px; font: inherit; font-size: 13px; }
.btn-sm { padding: 5px 10px; font-size: 12px; margin-right: 6px; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.modal-meta { margin: 0 0 14px; font-size: 13px; line-height: 1.8; }
.field { display: block; font-size: 13px; }
.field span { display: block; margin-bottom: 6px; font-weight: 600; }
.input { width: 100%; padding: 9px 10px; border: 1px solid var(--line); background: #fff; color: var(--ink); font: inherit; font-size: 13px; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
.small { font-size: 12px; }
</style>
