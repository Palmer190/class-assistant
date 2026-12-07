// tests/utils/sms.test.js
import { it, expect } from 'vitest'
import { buildSms } from '../../src/utils/sms.js'
it('approve default text names account and password', () => {
  const s = buildSms('approve', { no:'T2026006' })
  expect(s.content).toContain('登录号')
  expect(s.content).toContain('初始密码')
})
it('reset template names login id and changed password', () => {
  const s = buildSms('reset', { no:'20230304', password:'newpass' })
  expect(s.type).toBe('reset')
  expect(s.content).toContain('20230304')
  expect(s.content).toContain('newpass')
  expect(s.content).toContain('重置')
})
