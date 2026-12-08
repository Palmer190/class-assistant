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
