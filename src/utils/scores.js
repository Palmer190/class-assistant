// src/utils/scores.js
// 计分与名单分母：纯函数，输入 DB 返回统计结果，不改动 DB。
import { hwStatus } from './status.js'

// 单次作业名单优先，否则继承课程名单；覆盖名单可为空数组。
export function resolveRoster(hw, db) {
  if (Object.prototype.hasOwnProperty.call(db.homeworkRosters, hw.id)) {
    return db.homeworkRosters[hw.id]
  }
  return db.courseRosters[hw.courseId] || []
}

// 分值来自作业创建时的配置；未提交/尚未提交不算分。
export function scoreOf(kind, hw) {
  if (kind === 'on_time') return hw.scoreOnTime
  if (kind === 'late') return hw.scoreLate
  if (kind === 'missing') return hw.scoreMissing
  return 0
}

function pct(part, total) {
  return total === 0 ? 0 : Math.round((part * 100) / total)
}

// 台账分母是名单，而不是提交记录：没提交记录的人也要占一行。
export function ledgerOf(focusWorkId, db) {
  const hw = db.homeworks.find((h) => h.id === focusWorkId)
  const roster = hw ? resolveRoster(hw, db) : []
  const submissions = db.submissions[focusWorkId] || {}
  const status = hw ? hwStatus(hw, 'now') : ''
  const closed = status === 'closed_manual' || status === 'closed_auto'

  const rows = roster.map((studentId) => {
    const student = db.students.find((s) => s.id === studentId) || {}
    const sub = submissions[studentId]
    const state = sub && sub.state ? sub.state : (closed ? 'missing' : 'not_submitted')
    return {
      studentId,
      no: student.no || '',
      name: student.name || '',
      cls: student.cls || '',
      state,
      at: sub ? sub.at : '',
      files: sub ? sub.files : [],
      score: hw ? scoreOf(state, hw) : 0
    }
  })

  const onTime = rows.filter((r) => r.state === 'on_time').length
  const late = rows.filter((r) => r.state === 'late').length
  const missing = rows.filter((r) => r.state === 'missing').length
  return {
    total: rows.length,
    onTime,
    late,
    missing,
    submitted: onTime + late,
    rows
  }
}

// 多次作业汇总；口径与 SPEC.stats 一致（按人·次计分母）。
export function statsSummary(hwIds, db) {
  const ledgers = hwIds.map((id) => ledgerOf(id, db))
  const sum = (key) => ledgers.reduce((n, l) => n + l[key], 0)
  const scoreSum = ledgers.reduce(
    (n, l) => n + l.rows.reduce((s, r) => s + r.score, 0),
    0
  )
  const total = sum('total')
  const onTime = sum('onTime')
  const late = sum('late')
  const missing = sum('missing')
  const submitted = sum('submitted')
  return {
    total,
    onTime,
    late,
    missing,
    submitted,
    onTimePct: pct(onTime, total),
    latePct: pct(late, total),
    missingPct: pct(missing, total),
    submittedPct: pct(submitted, total),
    scoreSum
  }
}
