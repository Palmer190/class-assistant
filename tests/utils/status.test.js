// tests/utils/status.test.js
import { it, expect } from 'vitest'
import { hwStatus, submitKind, canSubmit, canEditSubmit } from '../../src/utils/status.js'
const HW03 = { openAt:'2026-11-06 08:00', closeAt:'2026-11-10 12:00', status:'closed_manual', closedAt:'2026-11-10 11:42', allowLate:true }
it('manual close is terminal and opens late submit when allowed', () => {
  expect(hwStatus(HW03,'now')).toBe('closed_manual')
  expect(canSubmit(HW03,'now',true)).toBe(true)
  expect(canSubmit(HW03,'now',false)).toBe(false)
  expect(canEditSubmit(HW03,'now')).toBe(false) // EX-07
})
it('missing is settled from no submission after close', () => {
  expect(submitKind(HW03,'now',false)).toBe('missing')
  expect(submitKind(HW03,'now',true)).toBe('late')
})

const HW04 = { openAt:'2026-11-10 10:00', closeAt:'2026-11-15 23:59', status:'open', allowLate:true }

it('demo clock after closeAt derives closed_auto by pure derivation', () => {
  expect(hwStatus(HW04,'now')).toBe('open')
  expect(hwStatus(HW04,'after')).toBe('closed_auto')
  expect(HW04.status).toBe('open') // 不写回 DB / hw
  expect(submitKind(HW04,'after',false)).toBe('missing')
  expect(submitKind(HW04,'after',true)).toBe('late')
  expect(canSubmit(HW04,'after',true)).toBe(true)   // 关闭 + 允许补交
  expect(canSubmit(HW04,'after',false)).toBe(false)
  expect(canEditSubmit(HW04,'after')).toBe(false)   // EX-07
})

it('explicit closed status stays terminal under the after clock', () => {
  expect(hwStatus(HW03,'after')).toBe('closed_manual')
  expect(hwStatus({ ...HW04, status: 'closed_auto' }, 'now')).toBe('closed_auto')
})

it('openAt check takes precedence so future drafts stay not_started', () => {
  const draft = { openAt:'2026-12-01 08:00', closeAt:'2026-12-05 23:59', status:'not_started', allowLate:true }
  expect(hwStatus(draft,'after')).toBe('not_started')
})
