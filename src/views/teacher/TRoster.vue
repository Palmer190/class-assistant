<template>
  <main class="teacher-layout">
    <SideBar />
    <section class="teacher-main">
      <PageHead
        kicker="TEACHER / 学生名单"
        title="学生名单"
        desc="按学期与课程查看与维护课程名单或单次作业名单；移出名单不删除学生账号"
      >
        <template #actions>
          <span class="head-chip">{{ rows.length }} 人在名单</span>
        </template>
      </PageHead>

      <div class="filter-bar">
        <label class="filter-item">
          <span>学期</span>
          <select v-model="termId" @change="onTermChange">
            <option value="">全部学期</option>
            <option v-for="t in store.DB.terms" :key="t.id" :value="t.id">{{ t.label || t.name }}</option>
          </select>
        </label>
        <label class="filter-item">
          <span>课程</span>
          <select v-model="courseId" @change="onCourseChange">
            <option value="">请选择课程</option>
            <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.name }}（{{ c.code }}）</option>
          </select>
        </label>
        <label class="filter-item">
          <span>名单类型</span>
          <select v-model="rosterType">
            <option value="course">课程名单</option>
            <option value="hw">单次作业</option>
          </select>
        </label>
        <label v-if="rosterType === 'hw'" class="filter-item">
          <span>作业</span>
          <select v-model="hwId">
            <option value="">请选择作业</option>
            <option v-for="h in homeworks" :key="h.id" :value="h.id">{{ h.id }} · {{ h.name }}</option>
          </select>
        </label>
      </div>

      <p class="notice">
        {{ rosterType === 'course' ? '课程名单：一门课一份，作业默认继承。' : '单次作业：独立名单，切换时复制课程名单，增删不影响课程名单。' }}
        从名单「移出」只移除名单记录，<b>不删除学生账号</b>，管理员仍可为该生管理密码。
      </p>

      <section class="card">
        <div class="card-head">
          <h2>{{ listTitle }}</h2>
          <span class="muted">登录密码以掩码显示</span>
        </div>
        <div class="table-scroll">
          <table class="reg">
            <thead>
              <tr><th>#</th><th>学号</th><th>姓名</th><th>班级</th><th>登录密码</th><th>操作</th></tr>
            </thead>
            <tbody>
              <tr v-for="(stu, i) in rows" :key="stu.id">
                <td class="mono muted">{{ String(i + 1).padStart(2, '0') }}</td>
                <td class="mono">{{ stu.no }}</td>
                <td><b>{{ stu.name }}</b></td>
                <td>{{ stu.cls || '—' }}</td>
                <td class="mono muted">{{ maskPwd(passwordOf(stu)) }}</td>
                <td><button type="button" class="btn btn-sm" data-act="remove" @click="remove(stu)">移出名单</button></td>
              </tr>
              <tr v-if="!rows.length"><td class="empty" colspan="6">{{ emptyHint }}</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="card panel">
        <div class="card-head"><h2>手工添加</h2><span class="muted">学号重复将跳过（EX-11）</span></div>
        <form class="form-row" @submit.prevent="addOne">
          <label class="field"><span>学号</span><input v-model="newNo" class="input mono" type="text" placeholder="如 20230113" /></label>
          <label class="field"><span>姓名</span><input v-model="newName" class="input" type="text" placeholder="学生姓名" /></label>
          <label class="field"><span>班级</span><input v-model="newCls" class="input" type="text" placeholder="如 计科2301" /></label>
          <button type="submit" class="btn btn-primary">添加到名单</button>
        </form>
      </section>

      <section class="card panel">
        <div class="card-head"><h2>上传名单</h2><span class="muted">支持 .csv / .txt，每行「学号,姓名,班级」</span></div>
        <div class="upload-wrap">
          <UploadZone
            accept=".csv,.txt"
            title="上传名单文件"
            hint="点击选择或按 Enter / 空格；重复学号自动跳过"
            @files="onFiles"
          />
        </div>
        <p v-if="uploadResult" class="upload-result mono" data-act="upload-result">
          上传完成：成功 {{ uploadResult.ok }}，跳过 {{ uploadResult.skipped }}
        </p>
      </section>
    </section>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAppStore } from '../../stores/index.js'
import { maskPwd } from '../../utils/ids.js'
import { resolveRoster } from '../../utils/scores.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import UploadZone from '../../components/UploadZone.vue'

const store = useAppStore()

const termId = ref('')
const courseId = ref(store.DB.courses[0]?.id || '')
const rosterType = ref('course')
const hwId = ref('')

const courses = computed(() => store.DB.courses.filter((c) => !termId.value || c.termId === termId.value))
const homeworks = computed(() =>
  store.DB.homeworks.filter((h) =>
    (!termId.value || h.termId === termId.value) && (!courseId.value || h.courseId === courseId.value)
  )
)
const currentCourse = computed(() => store.DB.courses.find((c) => c.id === courseId.value))
const currentHw = computed(() => store.DB.homeworks.find((h) => h.id === hwId.value))

// 单次作业只有显式覆盖名单才可读；未切换为单独名单时显示空态，避免误改课程名单。
const rosterIds = computed(() => {
  if (rosterType.value === 'course') return store.DB.courseRosters[courseId.value] || []
  if (!hwId.value || !Object.prototype.hasOwnProperty.call(store.DB.homeworkRosters, hwId.value)) return []
  return resolveRoster({ id: hwId.value, courseId: courseId.value }, store.DB)
})
const rows = computed(() =>
  rosterIds.value.map((id) => store.DB.students.find((s) => s.id === id)).filter(Boolean)
)

const listTitle = computed(() => {
  if (rosterType.value === 'course') return `${currentCourse.value?.name || '课程'} · 课程名单`
  return `${currentHw.value?.id || '单次作业'} · 单独名单`
})
const emptyHint = computed(() => {
  if (rosterType.value === 'course') return '该课程暂无学生名单'
  if (!hwId.value) return '请先选择作业'
  return '该作业暂无单独名单，请在作业设置中切换为「本次作业单独名单」'
})

function onTermChange() {
  if (!courses.value.some((c) => c.id === courseId.value)) {
    courseId.value = courses.value[0]?.id || ''
  }
  if (rosterType.value === 'hw' && !homeworks.value.some((h) => h.id === hwId.value)) hwId.value = ''
}
function onCourseChange() {
  // 换课程后原作业已不在范围内，清掉避免跨课程查看/改写单独名单。
  if (rosterType.value === 'hw' && !homeworks.value.some((h) => h.id === hwId.value)) hwId.value = ''
}
function passwordOf(stu) {
  return store.DB.studentPasswords[stu.id]?.current || ''
}
function courseKey() {
  return rosterType.value === 'course' ? courseId.value : (currentHw.value?.courseId || courseId.value)
}
function targetRoster() {
  if (rosterType.value === 'course') {
    if (!courseId.value) return null
    if (!store.DB.courseRosters[courseId.value]) store.DB.courseRosters[courseId.value] = []
    return store.DB.courseRosters[courseId.value]
  }
  if (!hwId.value) return null
  if (!store.DB.homeworkRosters[hwId.value]) store.DB.homeworkRosters[hwId.value] = []
  return store.DB.homeworkRosters[hwId.value]
}

const newNo = ref('')
const newName = ref('')
const newCls = ref('')

// 课程名单沿用 addRosterStudent；单次作业只建账号，名单写入调用方持有的独立数组。
function ensureStudentForView(name, no, cls) {
  if (rosterType.value === 'course') {
    const key = courseKey()
    if (!key) {
      store.toast = '请先选择课程'
      return null
    }
    store.addRosterStudent(key, name, no, cls)
  } else {
    store.addStudent(name, no, cls)
  }
  return store.DB.students.find((s) => s.no === no) || null
}

function addOne() {
  const no = newNo.value.trim()
  const name = newName.value.trim()
  if (!no || !name) {
    store.toast = '请填写学号与姓名'
    return
  }
  const roster = targetRoster()
  if (!roster) {
    store.toast = rosterType.value === 'course' ? '请先选择课程' : '请先选择作业'
    return
  }
  // EX-11：学号在本名单内唯一，重复直接跳过。
  const existing = store.DB.students.find((s) => s.no === no)
  if (existing && roster.includes(existing.id)) {
    store.toast = `学号 ${no} 已在名单中，已跳过`
    return
  }
  const stu = ensureStudentForView(name, no, newCls.value.trim())
  if (!stu) return
  if (!roster.includes(stu.id)) roster.push(stu.id)
  newNo.value = ''
  newName.value = ''
  newCls.value = ''
}

// 只从名单移除：学生账号、密码与手机号均保留。
function remove(stu) {
  const roster = targetRoster()
  if (!roster) return
  const i = roster.indexOf(stu.id)
  if (i < 0) return
  roster.splice(i, 1)
  store.toast = `已将 ${stu.name} 移出名单（学生账号保留）`
}

const uploadResult = ref(null)

async function onFiles(files) {
  const file = files?.[0]
  if (!file) return
  if (!/\.(csv|txt)$/i.test(file.name || '')) {
    store.toast = '仅支持 .csv / .txt 名单文件'
    return
  }
  const roster = targetRoster()
  if (!roster) {
    store.toast = rosterType.value === 'course' ? '请先选择课程' : '请先选择作业'
    return
  }
  let text = ''
  if (typeof file.text === 'function') {
    text = await file.text()
  } else {
    text = await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result || '')
      reader.readAsText(file)
    })
  }
  let ok = 0
  let skipped = 0
  String(text).split(/\r?\n/).forEach((line) => {
    if (!line.trim()) return
    const [no, name, cls] = line.split(/[,，\t]/).map((x) => String(x).trim())
    if (!no || no === '学号' || String(no).toLowerCase() === 'no') return
    if (!name) {
      skipped += 1
      return
    }
    const existing = store.DB.students.find((s) => s.no === no)
    if (existing && roster.includes(existing.id)) {
      skipped += 1
      return
    }
    const stu = ensureStudentForView(name, no, cls || '')
    if (!stu) {
      skipped += 1
      return
    }
    if (!roster.includes(stu.id)) roster.push(stu.id)
    ok += 1
  })
  uploadResult.value = { ok, skipped }
  store.toast = `名单上传完成：成功 ${ok}，跳过 ${skipped}`
}
</script>

<style scoped>
.teacher-layout { display: flex; align-items: stretch; }
.teacher-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.head-chip { padding: 6px 10px; border: 1px solid var(--line); color: var(--accent); font-size: 12px; }
.filter-bar { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 14px; margin: 22px 0 14px; }
.filter-item { display: inline-flex; flex-direction: column; gap: 6px; font-size: 13px; }
.filter-item span { color: var(--muted); }
select, .input { padding: 8px 10px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
select { min-width: 180px; }
.notice { margin: 0 0 18px; padding: 10px 12px; border-left: 3px solid var(--accent); background: var(--paper); color: var(--inkSoft); font-size: 12px; line-height: 1.7; }
.card { border: 1px solid var(--line); background: var(--surface); }
.panel { margin-top: 18px; }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.table-scroll { overflow-x: auto; }
.reg { width: 100%; border-collapse: collapse; font-size: 13px; }
.reg th, .reg td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: left; }
.reg th { background: var(--paper); color: var(--inkSoft); font-size: 12px; font-weight: 600; white-space: nowrap; }
.reg tbody tr:hover { background: var(--paper); }
.empty { padding: 28px; color: var(--muted); text-align: center; }
.form-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px; padding: 16px 18px; }
.field { display: flex; flex-direction: column; gap: 6px; font-size: 12px; font-weight: 600; }
.field span { color: var(--inkSoft); }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 9px 14px; background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.btn-sm { padding: 5px 10px; font-size: 12px; }
.upload-wrap { padding: 18px; }
.upload-result { margin: 0; padding: 10px 18px; border-top: 1px solid var(--line); color: var(--green); font-size: 12px; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
</style>
