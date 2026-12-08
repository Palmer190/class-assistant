// src/utils/ids.js
// 账号身份识别与表单校验、脱敏（EX-16：无法识别默认按教师并提示核对）。

// 供登录页读取：roleByAccount 无法识别账号时置 true，识别成功时复位。
export const roleHint = { unrecognized: false }

export function consumeRoleHint() {
  const hinted = roleHint.unrecognized
  roleHint.unrecognized = false
  return hinted
}

export function roleByAccount(account) {
  const a = String(account ?? '').trim()
  if (a.startsWith('A')) {
    roleHint.unrecognized = false
    return 'admin'
  }
  if (a.startsWith('T')) {
    roleHint.unrecognized = false
    return 'teacher'
  }
  if (/^\d+$/.test(a)) {
    roleHint.unrecognized = false
    return 'student'
  }
  roleHint.unrecognized = true
  return 'teacher'
}

export function validTeacherNo(s) {
  return /^T\d{4,8}$/.test(String(s ?? '').trim())
}

export function validPhone(s) {
  return /^\d{11}$/.test(String(s ?? '').trim())
}

export function validPwd(s) {
  return String(s ?? '').length >= 6
}

export function maskPhone(p) {
  if (!p) return '未填写'
  const s = String(p)
  // 已脱敏的号码（含 ****）与合法 11 位号码以外的输入都不回显明文。
  if (/^\d{3}\*{4}\d{4}$/.test(s)) return s
  const masked = s.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
  return masked === s ? '未填写' : masked
}

export function maskPwd(p) {
  return p ? '•'.repeat(Math.min(10, String(p).length)) : '—'
}
