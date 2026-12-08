// src/stores/index.js
// 中央状态层：所有动作直接同步改动 Pinia state 中的 DB。
// 持久化在 Task 5 接入：DB 的任意深层变动都会写入 localStorage。
import { defineStore } from 'pinia'
import { freshDB, SPEC } from '../data/seed.js'
import { roleByAccount, consumeRoleHint, validPwd } from '../utils/ids.js'
import { CLOCKS, submitKind, canSubmit, canEditSubmit } from '../utils/status.js'
import { ledgerOf, statsSummary } from '../utils/scores.js'
import { buildSms } from '../utils/sms.js'

// ---------- 持久化 ----------
export const DB_KEY = 'ktzy_proto_db_v3'

function storage() {
  return typeof localStorage === 'undefined' ? null : localStorage
}

// 读回的数据与 freshDB() 的顶层结构对齐；缺字段或损坏时回退到演示数据。
export function loadDB() {
  const ls = storage()
  if (!ls) return freshDB()
  try {
    const raw = ls.getItem(DB_KEY)
    if (!raw) return freshDB()
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return freshDB()
    const template = freshDB()
    if (!Object.keys(template).every((key) => key in parsed)) return freshDB()
    return { ...template, ...parsed }
  } catch {
    return freshDB()
  }
}

export function saveDB(db) {
  const ls = storage()
  if (!ls) return
  try {
    ls.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    // 隐私模式或配额不足时静默降级，不影响演示流程。
  }
}

const persistedStores = new WeakSet()

// 按已有编号顺延，保留三位补零（SMS-004 / S13 / HW-06 …）。
function nextId(prefix, list) {
  const nums = list
    .map((item) => String(item.id ?? ''))
    .filter((id) => id.startsWith(prefix))
    .map((id) => Number.parseInt(id.slice(prefix.length), 10))
    .filter((n) => Number.isFinite(n))
  return `${prefix}${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`
}

// 只建立/复用学生账号（含缺省密码与手机号条目），不写入任何名单。
// 课程名单与单次作业名单各自决定如何收录返回的 id，互不污染。
function ensureStudent(db, name, no, cls) {
  let stu = db.students.find((s) => s.no === no)
  if (!stu) {
    stu = { id: nextId('S', db.students), no, name, cls }
    db.students.push(stu)
    db.studentPasswords[stu.id] = {
      current: no, default: no, updatedAt: '—', updatedBy: '系统默认'
    }
    db.studentPhones[stu.id] = ''
  }
  return stu
}

function appendSms(db, payload) {
  const record = {
    id: nextId('SMS-', db.smsLog),
    to: '',
    teacher: '',
    type: '',
    content: '',
    time: SPEC.demoNow,
    status: '已发送',
    ...payload
  }
  db.smsLog.push(record)
  return record
}

export const useAppStore = defineStore('app', {
  state: () => ({
    DB: loadDB(),
    S: null,
    toast: ''
  }),

  getters: {
    pendingCount: (state) => state.DB.teachers.filter((t) => t.status === 'pending').length,
    smsCount: (state) => state.DB.smsLog.length,
    kpis: (state) => ({
      pending: state.DB.teachers.filter((t) => t.status === 'pending').length,
      active: state.DB.teachers.filter((t) => t.status === 'active').length,
      roster: Object.values(state.DB.courseRosters).reduce((n, r) => n + r.length, 0),
      sms: state.DB.smsLog.length
    })
  },

  actions: {
    // ---------- 持久化 ----------
    // Pinia option store 无法在 state 中直接 watch(this.DB)，$subscribe 内部即对
    // 整个 $state 做 deep watch，可覆盖 DB 的任意嵌套改动；由 main.js 调用一次。
    initPersistence() {
      if (persistedStores.has(this)) return
      persistedStores.add(this)
      this.$subscribe((_mutation, state) => {
        saveDB(state.DB)
      }, { detached: true, flush: 'sync' })
      saveDB(this.DB)
    },

    // ---------- 会话 ----------
    login(account, password) {
      const role = roleByAccount(account)
      // EX-16：hint 必须随最终结果一并呈现，不能在后续分支被覆盖。
      const hint = consumeRoleHint() ? '未能识别账号类型，已按教师处理，请核对工号' : ''
      const a = String(account ?? '').trim()
      const pwd = String(password ?? '')
      let user = null

      if (role === 'admin') {
        const admin = this.DB.accounts.admin
        if (admin.account === a && admin.password === pwd) {
          user = { role: 'admin', id: admin.id, account: a, name: admin.name, phone: admin.phone }
        }
      } else if (role === 'teacher') {
        const t = this.DB.teachers.find((x) => x.no === a || x.id === a)
        if (t && t.status === 'active' && t.password === pwd) {
          user = { role: 'teacher', id: t.id, no: t.no, account: a, name: t.name, phone: t.phone, status: t.status }
        }
      } else {
        const stu = this.DB.students.find((x) => x.no === a)
        const rec = stu && this.DB.studentPasswords[stu.id]
        if (stu && rec && rec.current === pwd) {
          user = {
            role: 'student',
            id: stu.id,
            no: stu.no,
            account: a,
            name: stu.name,
            cls: stu.cls,
            phone: this.DB.studentPhones[stu.id] || ''
          }
        }
      }

      if (!user) {
        const error = '账号或密码错误，或账号尚未启用'
        this.toast = hint ? `${hint}；${error}` : error
        return false
      }
      this.S = user
      const welcome = `欢迎，${user.name || user.account}`
      this.toast = hint ? `${hint}；${welcome}` : welcome
      return true
    },

    logout() {
      this.S = null
      this.toast = '已退出登录'
    },

    // ---------- 管理员：教师账号与短信 ----------
    approveTeacher(id, smsText, send) {
      const t = this.DB.teachers.find((x) => x.id === id || x.no === id)
      if (!t || t.status === 'active') {
        this.toast = '教师不存在或已启用'
        return
      }
      t.status = 'active'
      if (t.source === '教师注册申请') t.source = '教师注册审核通过'
      // 本体状态改动成功后，才按 send 决定是否留痕。
      if (send) {
        appendSms(this.DB, {
          to: t.phone,
          teacher: t.name,
          type: 'approve',
          content: smsText || buildSms('approve', { no: t.no }).content
        })
      }
      this.toast = send ? '已批准并留下短信记录' : '已批准，未发送短信'
    },

    rejectTeacher(id, reason) {
      const t = this.DB.teachers.find((x) => x.id === id || x.no === id)
      if (!t) return
      t.status = 'rejected'
      t.reason = reason || ''
      appendSms(this.DB, {
        to: t.phone,
        teacher: t.name,
        type: 'reject',
        content: buildSms('reject', { reason: t.reason }).content
      })
      this.toast = '已驳回并留下短信记录'
    },

    addTeacher(draft, smsText, send) {
      const d = draft || {}
      const no = String(d.no ?? '').trim()
      if (!no || this.DB.teachers.some((t) => t.no === no)) {
        this.toast = '工号无效或重复'
        return
      }
      const t = {
        id: no,
        no,
        name: d.name || '',
        phone: d.phone || '',
        password: d.password || no,
        status: 'active',
        source: d.source || '后台直接添加',
        appliedAt: SPEC.demoNow,
        reason: ''
      }
      this.DB.teachers.push(t)
      if (send) {
        appendSms(this.DB, {
          to: t.phone,
          teacher: t.name,
          type: 'direct',
          content: smsText || buildSms('direct', { no: t.no, password: t.password }).content
        })
      }
      this.toast = '教师账号已开通'
    },

    // 教师台账「通知」（FR-31）：仅留痕，不改变账号状态；取消时页面不调用本动作。
    notifyTeacher(id, smsText) {
      const t = this.DB.teachers.find((x) => x.id === id || x.no === id)
      if (!t) {
        this.toast = '教师不存在'
        return
      }
      appendSms(this.DB, {
        to: t.phone,
        teacher: t.name,
        type: 'direct',
        content: smsText || buildSms('direct', { no: t.no }).content
      })
      this.toast = '已发送并留下短信记录'
    },

    batchImport(text) {
      let ok = 0
      let skipped = 0
      String(text ?? '').split(/\r?\n/).forEach((line) => {
        if (!line.trim()) return
        const [no, name, phone, password] = line.split(/[,，]/).map((x) => x.trim())
        if (no === '工号' || String(no).toLowerCase() === 'no') return // 表头自动跳过
        if (!/^T\d{4,8}$/.test(no) || !/^\d{11}$/.test(phone || '') || !password ||
            this.DB.teachers.some((t) => t.no === no)) {
          skipped += 1
          return
        }
        this.DB.teachers.push({
          id: no, no, name: name || '', phone, password,
          status: 'active', source: '批量导入', appliedAt: SPEC.demoNow, reason: ''
        })
        ok += 1
      })
      this.toast = `批量导入完成：成功 ${ok}，跳过 ${skipped}`
      return { ok, skipped }
    },

    resetStudentPwd(sid, pwd, notify) {
      const rec = this.DB.studentPasswords[sid]
      if (!rec || !pwd) return
      rec.current = pwd
      rec.updatedAt = SPEC.demoNow
      rec.updatedBy = this.S?.role === 'admin' ? `管理员 ${this.S.name}` : '管理员'
      // FR-11：密码重置必须生成短信留痕；notify 只影响提示文案，不影响记录生成。
      const stu = this.DB.students.find((s) => s.id === sid) || {}
      appendSms(this.DB, {
        to: this.DB.studentPhones[sid] || '',
        teacher: stu.name || '',
        type: 'reset',
        content: buildSms('reset', { no: stu.no, password: pwd }).content
      })
      this.toast = notify ? '学生密码已重置，短信已留痕' : '学生密码已重置'
    },

    deleteSms(id) {
      this.DB.smsLog = this.DB.smsLog.filter((x) => x.id !== id)
      this.toast = '短信记录已删除'
    },

    // ---------- 教师：作业与学生提交 ----------
    submitHomework(hwId, files) {
      const hw = this.DB.homeworks.find((h) => h.id === hwId)
      if (!hw || !this.S || this.S.role !== 'student') {
        this.toast = '请先以学生账号登录'
        return
      }
      if (!canSubmit(hw, CLOCKS.now, hw.allowLate)) {
        this.toast = '当前不可提交'
        return
      }
      if (!this.DB.submissions[hwId]) this.DB.submissions[hwId] = {}
      const sid = this.S.id
      const had = !!this.DB.submissions[hwId][sid]
      if (had && !canEditSubmit(hw, CLOCKS.now)) {
        this.toast = '作业已关闭，不能重交'
        return
      }
      // 写入记录即视为已提交：关闭后为补交，进行中为正常提交；覆盖原先推导出的 missing。
      const state = submitKind(hw, CLOCKS.now, true)
      this.DB.submissions[hwId][sid] = {
        state,
        at: SPEC.demoNow,
        files: (files || []).map((f) => (typeof f === 'string' ? f : f.name || String(f)))
      }
      this.toast = state === 'late' ? '补交成功' : '提交成功'
    },

    deleteSubmission(hwId) {
      const hw = this.DB.homeworks.find((h) => h.id === hwId)
      if (!hw || !this.S || this.S.role !== 'student') return
      if (!canEditSubmit(hw, CLOCKS.now)) {
        this.toast = '作业已关闭，不能删除'
        return
      }
      const bucket = this.DB.submissions[hwId]
      if (bucket) delete bucket[this.S.id]
      this.toast = '提交已删除'
    },

    closeHomework(hwId, mode) {
      const hw = this.DB.homeworks.find((h) => h.id === hwId)
      if (!hw || hw.status === 'closed_manual' || hw.status === 'closed_auto') return
      const m = mode === 'auto' ? 'auto' : 'manual'
      hw.closeMode = m
      hw.status = m === 'auto' ? 'closed_auto' : 'closed_manual'
      hw.closedAt = m === 'auto' ? hw.closeAt : SPEC.demoNow
      this.toast = m === 'auto' ? '已模拟到时关闭' : '已手动关闭'
    },

    toggleLate(hwId) {
      const hw = this.DB.homeworks.find((h) => h.id === hwId)
      if (hw) hw.allowLate = !hw.allowLate
    },

    addHomework(draft) {
      const d = draft || {}
      // EX-10：关闭时间必须晚于开放时间，否则拒绝保存。
      const openAt = String(d.openAt ?? SPEC.demoNow)
      const closeAt = String(d.closeAt ?? '2026-12-31 23:59')
      if (closeAt <= openAt) throw new Error('关闭时间必须晚于开放时间（EX-10）')
      const id = nextId('HW-', this.DB.homeworks)
      const courseId = d.courseId || this.DB.courses[0]?.id || ''
      const termId = d.termId || this.DB.courses.find((c) => c.id === courseId)?.termId || this.DB.terms[0]?.id || ''
      this.DB.homeworks.push({
        id,
        seq: Number(d.seq) || this.DB.homeworks.filter((h) => h.courseId === courseId).length + 1,
        name: d.name || '新建课堂作业',
        courseId,
        termId,
        openAt: d.openAt || SPEC.demoNow,
        closeAt: d.closeAt || '2026-12-31 23:59',
        scoreOnTime: Number(d.scoreOnTime ?? SPEC.score.onTime),
        scoreLate: Number(d.scoreLate ?? SPEC.score.late),
        scoreMissing: Number(d.scoreMissing ?? SPEC.score.missing),
        status: 'not_started',
        closeMode: null,
        closedAt: null,
        allowLate: d.allowLate !== false
      })
      this.DB.submissions[id] = {}
      this.DB.focusWorkId = id
      this.toast = '作业已创建'
      return id
    },

    addTerm(name) {
      const id = nextId('T-', this.DB.terms)
      this.DB.terms.push({ id, name, label: name, active: false })
      this.toast = '学期已新增'
    },

    addCourse(termId, name, code) {
      const id = nextId('C', this.DB.courses)
      this.DB.courses.push({ id, termId, name, code, teacher: this.S?.name || '' })
      this.DB.courseRosters[id] = []
      this.toast = '课程已新增'
    },

    // 仅建/复用学生账号并返回 id，不触碰任何名单（单次作业独立名单使用）。
    addStudent(name, no, cls) {
      return ensureStudent(this.DB, name, no, cls).id
    },

    addRosterStudent(courseId, name, no, cls) {
      if (!this.DB.courseRosters[courseId]) this.DB.courseRosters[courseId] = []
      const stu = ensureStudent(this.DB, name, no, cls)
      const roster = this.DB.courseRosters[courseId]
      if (!roster.includes(stu.id)) roster.push(stu.id)
      this.toast = '已添加到名单'
    },

    // ---------- 台账与统计转发 ----------
    ledgerOf(hwId) {
      return ledgerOf(hwId, this.DB)
    },

    statsSummary(hwIds) {
      return statsSummary(hwIds, this.DB)
    },

    // ---------- 个人中心与重置 ----------
    updateProfile(patch, currentPwd) {
      const p = patch || {}
      const s = this.S
      if (!s) return false
      let current
      if (s.role === 'teacher') {
        current = this.DB.teachers.find((t) => t.id === s.id)?.password
      } else if (s.role === 'student') {
        current = this.DB.studentPasswords[s.id]?.current
      } else {
        current = this.DB.accounts.admin.password
      }
      if (current !== String(currentPwd ?? '')) {
        this.toast = '当前密码不正确'
        return false
      }
      if (p.password) {
        if (!validPwd(p.password)) {
          this.toast = '新密码至少 6 位'
          return false
        }
        if (s.role === 'teacher') {
          const t = this.DB.teachers.find((x) => x.id === s.id)
          if (t) t.password = p.password
          if (this.DB.accounts.teacher.id === s.id) this.DB.accounts.teacher.password = p.password
        } else if (s.role === 'student') {
          this.DB.studentPasswords[s.id].current = p.password
        } else {
          this.DB.accounts.admin.password = p.password
        }
        s.password = p.password
      }
      if (p.phone) {
        if (s.role === 'student') {
          this.DB.studentPhones[s.id] = p.phone
        } else if (s.role === 'teacher') {
          const t = this.DB.teachers.find((x) => x.id === s.id)
          if (t) t.phone = p.phone
          if (this.DB.accounts.teacher.id === s.id) this.DB.accounts.teacher.phone = p.phone
        } else {
          this.DB.accounts.admin.phone = p.phone
        }
        s.phone = p.phone
      }
      this.toast = '资料已保存'
      return true
    },

    resetDemo() {
      const ls = storage()
      if (ls) ls.removeItem(DB_KEY)
      this.DB = freshDB()
      this.S = null
      this.toast = '演示数据已重置'
    }
  }
})
