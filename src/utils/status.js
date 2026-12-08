// src/utils/status.js
// 纯状态机：不依赖 Vue / Pinia，供各端共用。
import { SPEC } from '../data/seed.js'

// 原型演示时钟。'now' 为演示基线，'after' 为关闭之后的时刻。
export const CLOCKS = {
  now: '2026-11-10 15:36',
  after: '2026-11-16 09:00'
}

// 符号时钟解析为可排序的字符串；已是时间字符串时原样返回。
export function clockTime(clock) {
  if (clock === 'now') return SPEC.demoNow
  if (clock === 'after') return CLOCKS.after
  return clock
}

function isClosed(status) {
  return status === 'closed_manual' || status === 'closed_auto'
}

// 显式的关闭状态（closed_manual/closed_auto）为终态，不再由时钟改写。
// 其余状态由时钟推导：早于 openAt 为未开始，达到 closeAt 为自然关闭，否则进行中。
// 纯推导，不写回 hw；'YYYY-MM-DD HH:mm' 为定长时间格式，可直接按字典序比较。
export function hwStatus(hw, clock) {
  if (isClosed(hw.status)) return hw.status
  const now = clockTime(clock)
  if (now < hw.openAt) return 'not_started'
  if (now >= hw.closeAt) return 'closed_auto'
  return 'open'
}

export function submitKind(hw, clock, hadSubmit) {
  const status = hwStatus(hw, clock)
  if (isClosed(status)) return hadSubmit ? 'late' : 'missing'
  if (status === 'open') return hadSubmit ? 'on_time' : 'none'
  return 'none'
}

// 关闭后是否仍可补交由 allowLate 决定；进行中始终可交，未开始不可交。
export function canSubmit(hw, clock, allowLate = hw.allowLate) {
  const status = hwStatus(hw, clock)
  if (isClosed(status)) return allowLate === true
  return status === 'open'
}

// EX-07：关闭后禁止删除/重交。
export function canEditSubmit(hw, clock) {
  return !isClosed(hwStatus(hw, clock))
}
