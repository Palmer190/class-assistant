// tests/stores/store.test.js
import { it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAppStore } from '../../src/stores/index.js'
beforeEach(()=>{ setActivePinia(createPinia()) })
it('approve with cancel leaves no sms; with send adds exactly one', () => {
  const s = useAppStore(); const before = s.DB.smsLog.length
  s.approveTeacher('T2026003', '自定义', false)
  expect(s.DB.smsLog.length).toBe(before)
  s.approveTeacher('T2026004', '自定义', true)
  expect(s.DB.smsLog.length).toBe(before+1)
  expect(s.DB.teachers.find(t=>t.no==='T2026004').status).toBe('active')
})
it('delete sms keeps count in sync', () => {
  const s = useAppStore(); s.deleteSms('SMS-001')
  expect(s.DB.smsLog.length).toBe(2)
  expect(s.smsCount).toBe(2)
})
it('login rejects pending teacher and bad admin password', () => {
  const s = useAppStore()
  expect(s.login('T2026003','demo1234')).toBe(false)
  expect(s.login('A2026001','wrong')).toBe(false)
  expect(s.login('T2026001','demo1234')).toBe(true)
})
it('EX-16 hint survives failed login and is absent on recognized login', () => {
  const s = useAppStore()
  expect(s.login('xyz','whatever')).toBe(false)
  expect(s.toast).toMatch(/核对|无法识别|按教师/)
  expect(s.login('T2026001','demo1234')).toBe(true)
  expect(s.toast).not.toMatch(/核对|无法识别|按教师/)
})
it('EX-16 hint survives successful unrecognized-account login', () => {
  const s = useAppStore()
  s.addTeacher({ no:'xyz', name:'测试教师', phone:'13800001234', password:'pw1234' }, '', false)
  expect(s.login('xyz','pw1234')).toBe(true)
  expect(s.toast).toMatch(/核对|无法识别|按教师/)
})
it('password reset always generates a reset SMS even when notify is false', () => {
  const s = useAppStore()
  const before = s.smsCount
  s.resetStudentPwd('S12', 'newpass', false)
  expect(s.DB.studentPasswords.S12.current).toBe('newpass')
  expect(s.smsCount).toBe(before + 1)
  const rec = s.DB.smsLog[s.DB.smsLog.length - 1]
  expect(rec.type).toBe('reset')
  expect(rec.content).toContain('newpass')
  expect(rec.content).toContain('20230304')
})
it('late submit of missing student flips score from -10 to +5', () => {
  const s = useAppStore()
  s.DB.focusWorkId = 'HW-03'
  s.login('20230304','20230304') // controller ruling #2: acting user must be S12
  s.submitHomework('HW-03', [{name:'补交.pdf'}])
  const sub = s.DB.submissions['HW-03']['S12']
  expect(sub.state).toBe('late')
  expect(s.ledgerOf('HW-03').rows.find(r=>r.studentId==='S12').score).toBe(5)
})
