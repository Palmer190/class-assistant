// tests/utils/ids.test.js
import { describe, it, expect } from 'vitest'
import { roleByAccount, roleHint, consumeRoleHint, validTeacherNo, validPhone, maskPhone } from '../../src/utils/ids.js'
import { SPEC, freshDB } from '../../src/data/seed.js'

describe('account utils', () => {
  it('recognizes roles by prefix', () => {
    expect(roleByAccount('A2026001')).toBe('admin')
    expect(roleByAccount('T2026001')).toBe('teacher')
    expect(roleByAccount('20230304')).toBe('student')
    expect(roleByAccount('xyz')).toBe('teacher') // EX-16
  })

  it('sets and clears EX-16 role hint', () => {
    expect(roleByAccount('xyz')).toBe('teacher') // EX-16
    expect(roleHint.unrecognized).toBe(true)
    expect(consumeRoleHint()).toBe(true)
    expect(roleHint.unrecognized).toBe(false)
    expect(consumeRoleHint()).toBe(false)

    expect(roleByAccount('T2026001')).toBe('teacher')
    expect(roleHint.unrecognized).toBe(false)
    expect(roleByAccount('A2026001')).toBe('admin')
    expect(roleHint.unrecognized).toBe(false)
    expect(roleByAccount('20230304')).toBe('student')
    expect(roleHint.unrecognized).toBe(false)
  })

  it('validates teacher no / phone / masks', () => {
    expect(validTeacherNo('T2026003')).toBe(true)
    expect(validTeacherNo('T123')).toBe(false)
    expect(validPhone('13800001234')).toBe(true)
    expect(maskPhone('13800001234')).toBe('138****1234')
  })

  it('masks phone numbers without leaking invalid input', () => {
    expect(maskPhone('139****1122')).toBe('139****1122') // 已脱敏值原样返回
    expect(maskPhone('')).toBe('未填写')
    expect(maskPhone('123')).toBe('未填写') // 非法短输入不回显明文
  })
})

describe('seed data', () => {
  it('HW-03 baseline is 12 people = 45 points', () => {
    const db = freshDB()
    expect(db.courseRosters.C01.length).toBe(12)
    expect(db.students.length).toBe(12)
    expect(db.smsLog.length).toBe(3)
  })

  it('keeps the prototype demo values', () => {
    const db = freshDB()
    expect(db.homeworks[2].id).toBe('HW-03')
    expect(db.studentPasswords.S12.current).toBe('20230304')
    expect(db.studentPasswords.S04.current).toBe('ZYZ*0426')
    expect(SPEC.demoNow).toBe('2026-11-10 15:36')
  })

  it('returns independent deep clones', () => {
    const first = freshDB()
    const second = freshDB()
    first.students[0].name = 'changed'
    first.courseRosters.C01.push('X')
    expect(second.students[0].name).not.toBe('changed')
    expect(second.courseRosters.C01).not.toContain('X')
  })
})
