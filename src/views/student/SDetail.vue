<template>
  <main class="student-layout">
    <SideBar />
    <section class="student-main">
      <PageHead
        kicker="STUDENT / 作业详情"
        title="作业详情与提交"
        desc="状态驱动提交窗口：未开始不可提交，进行中上传/删除重交，关闭后按设置补交"
      >
        <template #actions>
          <button type="button" class="icon-btn" data-act="back" @click="go('s-home')">返回作业中心</button>
          <button type="button" class="icon-btn" data-act="grades" @click="go('s-grades')">我的成绩</button>
        </template>
      </PageHead>

      <p v-if="!hw" class="empty">未找到该作业，请从作业中心进入。</p>
      <template v-else>
        <section class="card summary">
          <div class="card-head">
            <h2>{{ hw.name }}</h2>
            <StatusBadge :state="status" />
          </div>
          <div class="summary-grid">
            <div><span>编号</span><b class="mono">{{ hw.id }} · 第{{ hw.seq }}次</b></div>
            <div><span>学期 / 课程</span><b>{{ termLabel }} / {{ courseName }}</b></div>
            <div><span>开放 → 关闭</span><b class="mono">{{ hw.openAt }} → {{ hw.closeAt }}</b></div>
            <div><span>我的提交</span><StatusBadge :state="myState" /></div>
            <div>
              <span>我的得分</span>
              <b class="mono">{{ myScore ? `${myScore > 0 ? '+' : ''}${myScore} 分` : '暂不计分' }}</b>
            </div>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2>提交作业</h2>
            <span class="muted">{{ scoreNote }}</span>
          </div>
          <div class="submit-body">
            <p class="rule">
              支持扩展名 {{ allowedExtLabel }}；单个文件不超过 {{ maxFileMB }}MB；最多 {{ maxFiles }} 个文件。
            </p>

            <div v-if="!canSubmitEntry" class="notice">
              作业未开始，或教师关闭后未开放补交，当前不可提交。
            </div>
            <UploadZone
              v-else
              data-act="upload"
              :multiple="true"
              :accept="acceptAttr"
              title="点击选择作业文件"
              :hint="`整块区域可点击；也可按 Enter / 空格打开文件选择器（最多 ${maxFiles} 个）`"
              @files="onFiles"
            />

            <div v-if="pending.length" class="file-block">
              <h3>待提交文件（{{ pending.length }}/{{ maxFiles }}）</h3>
              <ul>
                <li v-for="(f, i) in pending" :key="f.name + '-' + i">
                  <span class="mono">{{ f.name }}</span>
                  <button type="button" class="link-btn" data-act="remove-pending" @click="removePending(i)">移除</button>
                </li>
              </ul>
            </div>

            <div v-if="mySub" class="file-block">
              <h3>已提交文件</h3>
              <ul>
                <li v-for="(name, i) in mySub.files" :key="name + '-' + i" class="mono">{{ name }}</li>
              </ul>
            </div>

            <div class="actions">
              <button
                v-if="canSubmitEntry"
                type="button"
                class="btn btn-primary"
                data-act="confirm"
                @click="confirmSubmit"
              >{{ confirmLabel }}</button>
              <button
                type="button"
                class="btn"
                data-act="delete"
                :disabled="!editable || !mySub"
                @click="deleteIt"
              >删除重交</button>
            </div>
            <p class="hint">EX-07 / EX-08：作业关闭后不能删除或重交；关闭后是否可补交由教师设置决定。</p>
          </div>
        </section>
      </template>
      <Toast />
    </section>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import { SPEC } from '../../data/seed.js'
import { hwStatus, submitKind, canSubmit, canEditSubmit } from '../../utils/status.js'
import { scoreOf } from '../../utils/scores.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import StatusBadge from '../../components/StatusBadge.vue'
import UploadZone from '../../components/UploadZone.vue'
import Toast from '../../components/Toast.vue'

const store = useAppStore()
const route = useRoute()
const router = useRouter()
const me = computed(() => store.S || {})

const ALLOWED_EXT = SPEC.enums.allowedExt.map((e) => String(e).toLowerCase())
const maxFileMB = SPEC.enums.maxFileMB
const maxFiles = SPEC.enums.maxFiles
const allowedExtLabel = ALLOWED_EXT.join(' / ')
const acceptAttr = ALLOWED_EXT.join(',')

const hwId = computed(() => String(route.query.hw || store.DB.focusWorkId || 'HW-03'))
const hw = computed(() => store.DB.homeworks.find((h) => h.id === hwId.value))
const status = computed(() => (hw.value ? hwStatus(hw.value, 'now') : ''))
const isClosed = computed(() => String(status.value).startsWith('closed'))
const canSubmitNow = computed(() => (hw.value ? canSubmit(hw.value, 'now', hw.value.allowLate) : false))
const editable = computed(() => (hw.value ? canEditSubmit(hw.value, 'now') : false))
const mySub = computed(() => (store.DB.submissions[hwId.value] || {})[me.value.id])
// 关闭后已有补交记录时只保留只读展示，不再给出上传/确认入口（store 守卫之外的一层 UI 门禁）。
const canSubmitEntry = computed(() => canSubmitNow.value && !(isClosed.value && !!mySub.value))
const myState = computed(() => {
  if (mySub.value) return mySub.value.state
  if (!hw.value) return 'not_submitted'
  const kind = submitKind(hw.value, 'now', false)
  return kind === 'none' ? 'not_submitted' : kind
})
const myScore = computed(() => (hw.value ? scoreOf(myState.value, hw.value) : 0))
const termLabel = computed(() => {
  const t = store.DB.terms.find((x) => x.id === hw.value?.termId)
  return t ? (t.label || t.name) : '—'
})
const courseName = computed(() => store.DB.courses.find((c) => c.id === hw.value?.courseId)?.name || '—')
const scoreNote = computed(() =>
  hw.value
    ? `正常 +${hw.value.scoreOnTime} / 补交 +${hw.value.scoreLate} / 未交 ${hw.value.scoreMissing}`
    : ''
)
const confirmLabel = computed(() =>
  isClosed.value
    ? `确认补交（+${hw.value?.scoreLate ?? SPEC.score.late}）`
    : `确认提交（+${hw.value?.scoreOnTime ?? SPEC.score.onTime}）`
)
const pending = ref([])

function onFiles(list) {
  if (!list || !list.length || !canSubmitEntry.value) return
  const accepted = []
  for (const file of Array.from(list)) {
    const name = String(file?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!ALLOWED_EXT.includes(ext)) {
      store.toast = `仅支持 ${allowedExtLabel} 格式`
      continue
    }
    if (typeof file.size === 'number' && file.size > maxFileMB * 1024 * 1024) {
      store.toast = `单个文件不能超过 ${maxFileMB}MB`
      continue
    }
    accepted.push({ name, size: file.size || 0 })
  }
  if (!accepted.length) return
  if (pending.value.length + accepted.length > maxFiles) {
    store.toast = `最多上传 ${maxFiles} 个文件`
    const room = maxFiles - pending.value.length
    if (room > 0) pending.value.push(...accepted.slice(0, room))
    return
  }
  pending.value.push(...accepted)
  store.toast = `已加入 ${accepted.length} 个待提交文件`
}

function removePending(index) {
  pending.value.splice(index, 1)
}

function confirmSubmit() {
  if (!canSubmitEntry.value) {
    store.toast = '当前不可提交'
    return
  }
  if (me.value.role !== 'student') {
    store.toast = '请先以学生账号登录'
    return
  }
  if (!pending.value.length) {
    store.toast = '请先选择文件'
    return
  }
  store.submitHomework(hwId.value, pending.value.map((f) => f.name))
  pending.value = []
}

function deleteIt() {
  store.deleteSubmission(hwId.value)
  pending.value = []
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
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.summary-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 24px; padding: 16px 18px; }
.summary-grid div { display: flex; align-items: baseline; gap: 10px; font-size: 13px; }
.summary-grid span { min-width: 86px; color: var(--muted); }
.submit-body { padding: 18px; }
.rule { margin: 0 0 14px; color: var(--inkSoft); font-size: 12px; line-height: 1.7; }
.notice { padding: 18px; border-left: 3px solid var(--muted); background: var(--paper); color: var(--muted); font-size: 13px; }
.file-block { margin-top: 16px; }
.file-block h3 { margin: 0 0 8px; font-size: 13px; }
.file-block ul { margin: 0; padding: 0; list-style: none; }
.file-block li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 0; border-bottom: 1px dashed var(--line); font-size: 13px; }
.link-btn { border: 0; background: none; color: var(--accent); font: inherit; font-size: 12px; cursor: pointer; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
.btn { padding: 9px 14px; border: 1px solid var(--ink); background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; cursor: pointer; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
.hint { margin: 12px 0 0; color: var(--muted); font-size: 11px; line-height: 1.6; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
.empty { padding: 28px; color: var(--muted); text-align: center; }
</style>
