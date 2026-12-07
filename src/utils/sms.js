// src/utils/sms.js
// 短信模板：按 SPEC.smsTemplates 填充占位符，模板本身不被修改。
import { SPEC } from '../data/seed.js'

// 兼容英文键名，调用方既可传 { 工号 } 也可传 { no }。
const ALIASES = { no: '工号', password: '初始密码', reason: '原因' }

// SPEC.smsTemplates 只有 approve/reject/direct；FR-11 要求密码重置也留痕，
// 故在模板层补一个本地 reset 模板，避免回退到 approve 造成错误文案。
const EXTRA_TEMPLATES = {
  reset: {
    title: '密码重置通知',
    content: '您的登录号是学号{工号}，密码已重置为{初始密码}，请登录后及时修改密码。',
    note: 'FR-11：密码重置必须生成短信记录；原型不真实发送。'
  }
}

function fill(text, ctx) {
  return String(text ?? '').replace(/\{([^}]+)\}/g, (_, key) => {
    const value = ctx[key] ?? ''
    return String(value)
  })
}

export function buildSms(type, ctx = {}) {
  const known = SPEC.smsTemplates[type] || EXTRA_TEMPLATES[type]
  const tpl = known || SPEC.smsTemplates.approve
  const values = { ...ctx }
  for (const [from, to] of Object.entries(ALIASES)) {
    if (values[from] !== undefined && values[to] === undefined) {
      values[to] = values[from]
    }
  }
  // 初始密码缺省即工号（FR-29：登录号是工号、初始密码是工号）。
  if (values['初始密码'] === undefined && values['工号'] !== undefined) {
    values['初始密码'] = values['工号']
  }
  return {
    type: known ? type : 'approve',
    title: tpl.title,
    content: fill(tpl.content, values),
    note: tpl.note
  }
}
