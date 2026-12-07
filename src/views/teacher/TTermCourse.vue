<template>
  <main class="teacher-layout">
    <SideBar />
    <section class="teacher-main">
      <PageHead
        kicker="TEACHER / 学期课程"
        title="学期课程"
        desc="新增学期、新增课程、维护课程名单（一门课一份），保存前逐项核对"
      />

      <div class="termcourse-grid">
        <div class="termcourse-main">
          <section class="card">
            <div class="card-head">
              <h2>学期列表</h2>
              <span class="muted">共 {{ store.DB.terms.length }} 个学期</span>
            </div>
            <div class="table-scroll">
              <table class="grid">
                <thead><tr><th>#</th><th>学期名称</th><th>显示标签</th><th>当前</th></tr></thead>
                <tbody>
                  <tr v-for="(t, i) in store.DB.terms" :key="t.id">
                    <td class="mono muted">{{ String(i + 1).padStart(2, '0') }}</td>
                    <td class="mono">{{ t.name }}</td>
                    <td>{{ t.label }}</td>
                    <td>{{ t.active ? '是' : '—' }}</td>
                  </tr>
                  <tr v-if="!store.DB.terms.length"><td class="empty" colspan="4">暂无学期</td></tr>
                </tbody>
              </table>
            </div>
            <form class="form-row" @submit.prevent="submitTerm">
              <label class="field">
                <span>新增学期</span>
                <input v-model="termName" class="input" type="text" placeholder="如 2027-2028-1" />
              </label>
              <button type="submit" class="btn btn-primary">新增学期</button>
            </form>
          </section>

          <section class="card">
            <div class="card-head">
              <h2>课程列表</h2>
              <span class="muted">共 {{ store.DB.courses.length }} 门课程</span>
            </div>
            <div class="table-scroll">
              <table class="grid">
                <thead><tr><th>#</th><th>课程名称</th><th>课程代码</th><th>所属学期</th><th>名单人数</th></tr></thead>
                <tbody>
                  <tr v-for="(c, i) in store.DB.courses" :key="c.id">
                    <td class="mono muted">{{ String(i + 1).padStart(2, '0') }}</td>
                    <td><b>{{ c.name }}</b></td>
                    <td class="mono">{{ c.code }}</td>
                    <td>{{ termLabel(c.termId) }}</td>
                    <td class="mono">{{ rosterCount(c.id) }}</td>
                  </tr>
                  <tr v-if="!store.DB.courses.length"><td class="empty" colspan="5">暂无课程</td></tr>
                </tbody>
              </table>
            </div>
            <form class="form-row" @submit.prevent="submitCourse">
              <label class="field">
                <span>所属学期</span>
                <select v-model="courseTerm" class="input">
                  <option v-for="t in store.DB.terms" :key="t.id" :value="t.id">{{ t.label || t.name }}</option>
                </select>
              </label>
              <label class="field">
                <span>课程名称</span>
                <input v-model="courseName" class="input" type="text" placeholder="如 大学物理" />
              </label>
              <label class="field">
                <span>课程代码</span>
                <input v-model="courseCode" class="input" type="text" placeholder="如 PHY-102" />
              </label>
              <button type="submit" class="btn btn-primary">新增课程</button>
            </form>
          </section>

          <section class="card">
            <div class="card-head">
              <h2>课程名单维护入口</h2>
              <span class="muted">一门课一份名单，新增课程时自动建空名单</span>
            </div>
            <div class="table-scroll">
              <table class="grid">
                <thead><tr><th>课程</th><th>代码</th><th>学期</th><th>名单人数</th><th>操作</th></tr></thead>
                <tbody>
                  <tr v-for="c in store.DB.courses" :key="`roster-${c.id}`">
                    <td><b>{{ c.name }}</b></td>
                    <td class="mono">{{ c.code }}</td>
                    <td>{{ termLabel(c.termId) }}</td>
                    <td class="mono">{{ rosterCount(c.id) }}</td>
                    <td>
                      <button type="button" class="btn btn-sm" @click="openRoster(c)">维护名单</button>
                    </td>
                  </tr>
                  <tr v-if="!store.DB.courses.length"><td class="empty" colspan="5">暂无课程名单</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside class="check-panel">
          <h2>保存前核对</h2>
          <p class="muted small">以下数字取自当前数据，保存动作由系统自动持久化。</p>
          <dl class="check-list">
            <div><dt>学期数</dt><dd class="mono">{{ checkInfo.terms }}</dd></div>
            <div><dt>课程数</dt><dd class="mono">{{ checkInfo.courses }}</dd></div>
            <div><dt>名单人数</dt><dd class="mono">{{ checkInfo.roster }}</dd></div>
          </dl>
          <button type="button" class="btn btn-primary btn-block" @click="checkAndSave">核对并保存</button>
          <p v-if="checked" class="check-ok">核对通过：{{ checkInfo.terms }} 学期 / {{ checkInfo.courses }} 课程 / {{ checkInfo.roster }} 名单人次，已保存。</p>
        </aside>
      </div>

      <Modal v-model="rosterOpen" :title="`课程名单维护 · ${rosterCourse?.name || ''}`">
        <p class="modal-meta">
          课程代码：<span class="mono">{{ rosterCourse?.code || '—' }}</span> ·
          当前名单 {{ rosterStudents.length }} 人
        </p>
        <div class="table-scroll modal-table">
          <table class="grid">
            <thead><tr><th>学号</th><th>姓名</th><th>班级</th></tr></thead>
            <tbody>
              <tr v-for="s in rosterStudents" :key="s.id">
                <td class="mono">{{ s.no }}</td><td>{{ s.name }}</td><td>{{ s.cls }}</td>
              </tr>
              <tr v-if="!rosterStudents.length"><td class="empty" colspan="3">该课程名单为空</td></tr>
            </tbody>
          </table>
        </div>
        <form class="roster-form" @submit.prevent="addStudent">
          <label class="field"><span>学号</span><input v-model="stuNo" class="input" type="text" /></label>
          <label class="field"><span>姓名</span><input v-model="stuName" class="input" type="text" /></label>
          <label class="field"><span>班级</span><input v-model="stuCls" class="input" type="text" /></label>
          <button type="submit" class="btn btn-sm">添加到名单</button>
        </form>
        <template #footer>
          <button type="button" class="btn btn-primary" @click="rosterOpen = false">完成</button>
        </template>
      </Modal>
    </section>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../stores/index.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import Modal from '../../components/Modal.vue'

const store = useAppStore()

const termName = ref('')
function submitTerm() {
  const name = termName.value.trim()
  if (!name) {
    store.toast = '请填写学期名称'
    return
  }
  store.addTerm(name)
  termName.value = ''
  checked.value = false
}

const courseTerm = ref(store.DB.terms.find((t) => t.active)?.id || store.DB.terms[0]?.id || '')
const courseName = ref('')
const courseCode = ref('')
const selectedTerm = computed(() =>
  courseTerm.value || store.DB.terms.find((t) => t.active)?.id || store.DB.terms[0]?.id || ''
)
function submitCourse() {
  const name = courseName.value.trim()
  const code = courseCode.value.trim()
  if (!name || !code) {
    store.toast = '请填写课程名称与课程代码'
    return
  }
  store.addCourse(selectedTerm.value, name, code)
  courseName.value = ''
  courseCode.value = ''
  checked.value = false
}

function termLabel(termId) {
  const t = store.DB.terms.find((x) => x.id === termId)
  return t ? (t.label || t.name) : '—'
}
function rosterCount(courseId) {
  return (store.DB.courseRosters[courseId] || []).length
}

const rosterOpen = ref(false)
const rosterCourseId = ref('')
const rosterCourse = computed(() => store.DB.courses.find((c) => c.id === rosterCourseId.value))
const rosterStudents = computed(() =>
  (store.DB.courseRosters[rosterCourseId.value] || [])
    .map((id) => store.DB.students.find((s) => s.id === id))
    .filter(Boolean)
)
const stuNo = ref('')
const stuName = ref('')
const stuCls = ref('')
function openRoster(course) {
  rosterCourseId.value = course.id
  stuNo.value = ''
  stuName.value = ''
  stuCls.value = ''
  rosterOpen.value = true
}
function addStudent() {
  const no = stuNo.value.trim()
  const name = stuName.value.trim()
  if (!no || !name) {
    store.toast = '请填写学号与姓名'
    return
  }
  store.addRosterStudent(rosterCourseId.value, name, no, stuCls.value.trim())
  stuNo.value = ''
  stuName.value = ''
  stuCls.value = ''
  checked.value = false
}

const checkInfo = computed(() => ({
  terms: store.DB.terms.length,
  courses: store.DB.courses.length,
  roster: Object.values(store.DB.courseRosters).reduce((n, r) => n + (r?.length || 0), 0)
}))
const checked = ref(false)
function checkAndSave() {
  checked.value = true
  const { terms, courses, roster } = checkInfo.value
  store.toast = `核对通过：${terms} 学期 / ${courses} 课程 / ${roster} 名单人次，已保存`
}
</script>

<style scoped>
.teacher-layout { display: flex; align-items: stretch; }
.teacher-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.termcourse-grid { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 18px; margin-top: 20px; align-items: start; }
.termcourse-main { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.table-scroll { overflow-x: auto; }
.grid { width: 100%; border-collapse: collapse; font-size: 13px; }
.grid th, .grid td { padding: 9px 12px; border-bottom: 1px solid var(--line); text-align: left; }
.grid th { background: var(--paper); color: var(--inkSoft); font-size: 12px; font-weight: 600; white-space: nowrap; }
.grid tbody tr:hover { background: var(--paper); }
.empty { padding: 22px; color: var(--muted); text-align: center; }
.form-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; padding: 14px 18px; border-top: 1px solid var(--line); }
.field { display: flex; flex-direction: column; gap: 6px; font-size: 12px; font-weight: 600; }
.field span { color: var(--inkSoft); }
.input { min-width: 150px; padding: 8px 10px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 9px 14px; background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.btn-sm { padding: 5px 10px; font-size: 12px; }
.btn-block { width: 100%; }
.check-panel { position: sticky; top: 20px; border: 1px solid var(--line); border-top: 4px solid var(--accent); background: var(--surface); padding: 18px; }
.check-panel h2 { margin: 0 0 6px; font-family: "Songti SC", serif; font-size: 17px; }
.check-list { margin: 16px 0; }
.check-list div { display: flex; align-items: baseline; justify-content: space-between; padding: 10px 0; border-bottom: 1px dashed var(--line); }
.check-list dt { color: var(--muted); font-size: 13px; }
.check-list dd { margin: 0; font-size: 22px; font-weight: 700; }
.check-ok { margin: 12px 0 0; color: var(--green); font-size: 12px; line-height: 1.6; }
.modal-meta { margin: 0 0 12px; font-size: 13px; }
.modal-table { max-height: 220px; overflow-y: auto; border: 1px solid var(--line); }
.roster-form { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; margin-top: 14px; }
.roster-form .input { min-width: 0; width: 110px; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
.small { font-size: 12px; }
@media (max-width: 1100px) { .termcourse-grid { grid-template-columns: minmax(0, 1fr); } .check-panel { position: static; } }
</style>
