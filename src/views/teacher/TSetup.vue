<template>
  <main class="teacher-layout">
    <SideBar />
    <section class="teacher-main">
      <PageHead
        kicker="TEACHER / 作业设置"
        title="作业设置"
        desc="配置单次作业的名单来源、三项分值与开放/关闭时间；学期与课程请在「学期课程」页维护"
      >
        <template #actions>
          <button type="button" class="btn" @click="go('t-works')">返回作业管理</button>
        </template>
      </PageHead>

      <p v-if="createdId" class="created-banner">作业 {{ createdId }} 已创建，可到「作业管理」中关闭或设为本次。</p>

      <div class="setup-grid">
        <section class="card">
          <div class="card-head">
            <h2>{{ editing ? '编辑作业' : '新建作业' }} · 基础配置</h2>
            <span class="muted mono">{{ hwId || 'NEW' }}</span>
          </div>
          <form class="form-grid" @submit.prevent="save">
            <label class="field field--wide">
              <span>作业名称</span>
              <input v-model="draft.name" class="input" type="text" placeholder="如 第6章 机械波 随堂练" />
            </label>
            <label class="field">
              <span>学期</span>
              <select v-model="termId" class="input">
                <option v-for="t in store.DB.terms" :key="t.id" :value="t.id">{{ t.label || t.name }}</option>
              </select>
            </label>
            <label class="field">
              <span>课程</span>
              <select v-model="courseId" class="input" @change="onCourseChange">
                <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.name }}（{{ c.code }}）</option>
              </select>
            </label>
            <label class="field">
              <span>名单来源</span>
              <select v-model="source" class="input" @change="onSourceChange">
                <option value="course">课程名单</option>
                <option value="override">本次作业单独名单</option>
              </select>
            </label>
            <div class="field">
              <span>有效名单人数</span>
              <b class="mono preview">{{ rosterPreview }} 人</b>
              <small class="hint">{{ sourceNote }}</small>
            </div>
            <label class="field">
              <span>开放时间</span>
              <input v-model="draft.openAt" class="input mono" type="text" placeholder="YYYY-MM-DD HH:mm" />
            </label>
            <label class="field">
              <span>关闭时间</span>
              <input v-model="draft.closeAt" class="input mono" type="text" placeholder="YYYY-MM-DD HH:mm" />
            </label>
            <div class="field field--wide">
              <span>三项分值</span>
              <div class="score-row">
                <label>正常提交<input v-model.number="draft.scoreOnTime" class="input input-num mono" type="number" /></label>
                <label>补交<input v-model.number="draft.scoreLate" class="input input-num mono" type="number" /></label>
                <label>未交<input v-model.number="draft.scoreMissing" class="input input-num mono" type="number" /></label>
              </div>
            </div>
            <label class="switch-row field--wide">
              <input type="checkbox" :checked="draft.allowLate" @change="onToggleLate" />
              <span>允许补交（关闭后仍可提交，按补交分值计）</span>
            </label>
            <div class="form-actions field--wide">
              <button type="submit" class="btn btn-primary">保存作业配置</button>
              <small class="hint">关闭时间必须晚于开放时间；切回课程名单会删除单独名单覆盖。</small>
            </div>
          </form>
        </section>

        <aside class="check-panel">
          <h2>配置摘要</h2>
          <dl class="check-list">
            <div><dt>作业</dt><dd>{{ draft.name || '—' }}</dd></div>
            <div><dt>名单来源</dt><dd>{{ source === 'override' ? '本次作业单独名单' : '课程名单' }}</dd></div>
            <div><dt>开放 → 关闭</dt><dd class="mono small">{{ draft.openAt }} → {{ draft.closeAt }}</dd></div>
            <div><dt>分值</dt><dd class="mono">{{ draft.scoreOnTime }} / {{ draft.scoreLate }} / {{ draft.scoreMissing }}</dd></div>
            <div><dt>允许补交</dt><dd>{{ draft.allowLate ? '是' : '否' }}</dd></div>
          </dl>
          <p class="notice">演示提示：切换为单独名单时复制当前课程名单，可独立增删；切回即删除覆盖，分母恢复课程名单。</p>
        </aside>
      </div>
    </section>
  </main>
</template>

<script setup>
import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import { SPEC } from '../../data/seed.js'
import { resolveRoster } from '../../utils/scores.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'

const store = useAppStore()
const route = useRoute()
const router = useRouter()

// 新建作业尚未分配 ID，单独名单暂存于该键，保存后迁移到真实作业 ID。
const DRAFT_KEY = '__draft__'

const hwId = computed(() => String(route.query.hw || ''))
const hw = computed(() => store.DB.homeworks.find((h) => h.id === hwId.value) || null)
const editing = computed(() => !!hw.value)

const termId = ref(String(route.query.term || ''))
const courseId = ref(String(route.query.course || ''))
const source = ref('course')
const createdId = ref('')

const courses = computed(() => store.DB.courses.filter((c) => !termId.value || c.termId === termId.value))
const rosterKey = computed(() => (editing.value ? hwId.value : DRAFT_KEY))
const rosterPreview = computed(() =>
  resolveRoster({ id: rosterKey.value, courseId: courseId.value }, store.DB).length
)
const sourceNote = computed(() =>
  source.value === 'override'
    ? '单独名单：切换时复制课程名单，独立增删，切回即删除覆盖'
    : '课程名单：作业默认继承该课程名单'
)

const draft = reactive({
  name: '',
  openAt: SPEC.demoNow,
  closeAt: '2026-11-15 23:59',
  scoreOnTime: SPEC.score.onTime,
  scoreLate: SPEC.score.late,
  scoreMissing: SPEC.score.missing,
  allowLate: true
})

function load() {
  createdId.value = ''
  const h = hw.value
  if (h) {
    courseId.value = h.courseId
    termId.value = h.termId || ''
    draft.name = h.name
    draft.openAt = h.openAt
    draft.closeAt = h.closeAt
    draft.scoreOnTime = h.scoreOnTime
    draft.scoreLate = h.scoreLate
    draft.scoreMissing = h.scoreMissing
    draft.allowLate = h.allowLate !== false
    source.value = Object.prototype.hasOwnProperty.call(store.DB.homeworkRosters, h.id) ? 'override' : 'course'
  } else {
    // 新建作业不继承上一次未保存的临时覆盖，避免其他课程/旧名单泄漏。
    delete store.DB.homeworkRosters[DRAFT_KEY]
    courseId.value = String(route.query.course || store.DB.courses[0]?.id || '')
    termId.value = String(route.query.term || store.DB.terms[0]?.id || '')
    draft.name = ''
    draft.openAt = SPEC.demoNow
    draft.closeAt = '2026-11-15 23:59'
    draft.scoreOnTime = SPEC.score.onTime
    draft.scoreLate = SPEC.score.late
    draft.scoreMissing = SPEC.score.missing
    draft.allowLate = true
    source.value = 'course'
  }
}
watch(hwId, load, { immediate: true })

// 未保存就离开时清掉临时覆盖，避免离开后 persisted DB 中出现孤儿名单。
onUnmounted(() => {
  if (!editing.value) delete store.DB.homeworkRosters[DRAFT_KEY]
})

function onCourseChange() {
  // 课程变化时，未保存的单独名单预览跟随新课程名单重建。
  if (source.value === 'override' && !editing.value) {
    store.DB.homeworkRosters[DRAFT_KEY] = [...(store.DB.courseRosters[courseId.value] || [])]
  }
}

function onSourceChange() {
  const key = rosterKey.value
  if (source.value === 'override') {
    // 新建作业每次切换都按当前课程名单重新复制，不复用可能残留的 __draft__。
    if (!editing.value) {
      store.DB.homeworkRosters[DRAFT_KEY] = [...(store.DB.courseRosters[courseId.value] || [])]
    } else if (!Object.prototype.hasOwnProperty.call(store.DB.homeworkRosters, key)) {
      store.DB.homeworkRosters[key] = [...(store.DB.courseRosters[courseId.value] || [])]
    }
    store.toast = '已复制课程名单为本次作业单独名单'
  } else {
    delete store.DB.homeworkRosters[key]
    store.toast = '已切回课程名单，单独名单覆盖已删除'
  }
}

function onToggleLate() {
  if (editing.value) store.toggleLate(hwId.value)
  draft.allowLate = !draft.allowLate
}

function save() {
  const name = String(draft.name || '').trim()
  if (!name) {
    store.toast = '请填写作业名称'
    return
  }
  const openAt = String(draft.openAt || '').trim()
  const closeAt = String(draft.closeAt || '').trim()
  if (!openAt || !closeAt || closeAt <= openAt) {
    store.toast = '关闭时间必须晚于开放时间（EX-10）'
    return
  }
  const payload = {
    name, openAt, closeAt, courseId: courseId.value, termId: termId.value,
    scoreOnTime: Number(draft.scoreOnTime),
    scoreLate: Number(draft.scoreLate),
    scoreMissing: Number(draft.scoreMissing),
    allowLate: draft.allowLate !== false
  }
  if (editing.value) {
    Object.assign(hw.value, payload)
    store.DB.focusWorkId = hwId.value
    store.toast = '作业配置已保存'
    return
  }
  let id
  try {
    id = store.addHomework(payload)
  } catch (err) {
    store.toast = err?.message || '关闭时间必须晚于开放时间（EX-10）'
    return
  }
  if (source.value === 'override') {
    store.DB.homeworkRosters[id] = [...(store.DB.homeworkRosters[DRAFT_KEY] || [])]
  }
  delete store.DB.homeworkRosters[DRAFT_KEY]
  createdId.value = id
  store.toast = `作业已创建：${id}`
}

function go(name) {
  if (router) router.push({ name })
  else window.location.assign(`/${name}`)
}
</script>

<style scoped>
.teacher-layout { display: flex; align-items: stretch; }
.teacher-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 9px 14px; background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.created-banner { margin: 14px 0 0; padding: 10px 14px; border-left: 3px solid var(--green); background: var(--paper); color: var(--green); font-size: 13px; }
.setup-grid { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 18px; margin-top: 20px; align-items: start; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; padding: 18px; }
.field { display: flex; flex-direction: column; gap: 6px; font-size: 12px; font-weight: 600; }
.field > span { color: var(--inkSoft); }
.field--wide { grid-column: 1 / -1; }
.input { width: 100%; padding: 9px 10px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.input-num { width: 100px; }
.score-row { display: flex; flex-wrap: wrap; gap: 18px; }
.score-row label { display: flex; flex-direction: column; gap: 6px; font-size: 12px; font-weight: 400; }
.preview { font-size: 18px; }
.hint { color: var(--muted); font-size: 11px; font-weight: 400; line-height: 1.5; }
.switch-row { flex-direction: row; align-items: center; gap: 8px; font-weight: 400; font-size: 13px; }
.switch-row input { width: 16px; height: 16px; accent-color: var(--accent); }
.form-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 14px; }
.check-panel { position: sticky; top: 20px; border: 1px solid var(--line); border-top: 4px solid var(--accent); background: var(--surface); padding: 18px; }
.check-panel h2 { margin: 0 0 6px; font-family: "Songti SC", serif; font-size: 17px; }
.check-list { margin: 16px 0; }
.check-list div { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 10px 0; border-bottom: 1px dashed var(--line); }
.check-list dt { color: var(--muted); font-size: 13px; white-space: nowrap; }
.check-list dd { margin: 0; font-size: 14px; text-align: right; }
.notice { margin: 12px 0 0; color: var(--inkSoft); font-size: 12px; line-height: 1.7; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
.small { font-size: 12px; }
@media (max-width: 1100px) { .setup-grid { grid-template-columns: minmax(0, 1fr); } .check-panel { position: static; } }
</style>
