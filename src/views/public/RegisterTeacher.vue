<template>
  <main class="register-page">
    <div class="register-top">
      <a class="link" href="/login">← 返回登录</a>
      <a class="link" href="/guide">原型导览 →</a>
    </div>

    <div class="register-grid">
      <section class="card card-pad">
        <PageHead
          kicker="Teacher Registration"
          title="教师注册申请"
          desc="工号即今后的登录账号；提交后进入待审核状态。"
        />
        <form class="register-form" @submit.prevent="submit">
          <div class="field">
            <label for="reg-no">工号</label>
            <input id="reg-no" v-model.trim="form.no" class="input mono" type="text" placeholder="如 T2026006" autocomplete="off">
            <p class="field-hint">格式：T + 4~8 位数字，且不可与已有教师工号重复。</p>
          </div>
          <div class="field">
            <label for="reg-name">姓名</label>
            <input id="reg-name" v-model.trim="form.name" class="input" type="text" placeholder="请输入真实姓名" autocomplete="off">
          </div>
          <div class="field">
            <label for="reg-phone">手机号</label>
            <input id="reg-phone" v-model.trim="form.phone" class="input mono" type="text" inputmode="numeric" placeholder="11 位手机号" autocomplete="off">
            <p class="field-hint">用于接收审核结果短信，须为 11 位数字。</p>
          </div>
          <div class="field">
            <label for="reg-pwd">初始密码</label>
            <input id="reg-pwd" v-model="form.password" class="input" type="password" autocomplete="off">
            <p class="field-hint">至少 6 位；审核通过后可用工号与初始密码登录教师端。</p>
          </div>

          <div v-if="store.toast" class="form-alert" role="status">{{ store.toast }}</div>
          <button class="btn btn-primary btn-block" type="submit">提交注册申请</button>
        </form>
      </section>

      <aside class="card card-pad register-note">
        <div class="section-label">提交说明 / Notes</div>
        <ol>
          <li>填写工号、姓名、手机号与初始密码四项信息。</li>
          <li>工号格式错误或已被占用时拒绝提交；手机号须为 11 位数字。</li>
          <li>提交成功后状态为「待审核」，此时用工号登录会被拦截。</li>
          <li>管理员审核通过后，结果将以短信形式通知到填写的手机号。</li>
        </ol>
        <p class="mono muted">示意数据 · 全部为虚构值</p>
      </aside>
    </div>
  </main>
</template>

<script setup>
import { reactive } from 'vue'
import { useAppStore } from '../../stores/index.js'
import { SPEC } from '../../data/seed.js'
import { validTeacherNo, validPhone, validPwd } from '../../utils/ids.js'
import PageHead from '../../components/PageHead.vue'

const store = useAppStore()
const form = reactive({ no: '', name: '', phone: '', password: '' })

function submit() {
  const no = String(form.no || '').trim()
  const name = String(form.name || '').trim()
  const phone = String(form.phone || '').trim()
  const password = String(form.password || '')

  if (!validTeacherNo(no)) {
    store.toast = '工号格式应为 T 加 4~8 位数字'
    return
  }
  if (!name) {
    store.toast = '请填写姓名'
    return
  }
  if (!validPhone(phone)) {
    store.toast = '手机号应为 11 位数字'
    return
  }
  if (!validPwd(password)) {
    store.toast = '初始密码至少 6 位'
    return
  }
  if (store.DB.teachers.some((t) => t.no === no || t.id === no)) {
    store.toast = '该工号已存在，请更换或联系管理员'
    return
  }

  store.DB.teachers.push({
    id: no,
    no,
    name,
    phone,
    password,
    status: 'pending',
    source: '教师注册申请',
    appliedAt: SPEC.demoNow,
    reason: ''
  })
  store.toast = '注册申请已提交，请等待管理员审核'
  form.no = ''
  form.name = ''
  form.phone = ''
  form.password = ''
}
</script>

<style scoped>
.register-page { max-width: 1080px; margin: 0 auto; padding: 28px 32px 48px; }
.register-top { display: flex; justify-content: space-between; margin-bottom: 20px; }
.card { background: var(--surface); border: 1px solid var(--line); }
.card-pad { padding: 24px; }
.register-grid { display: grid; grid-template-columns: 1.35fr 0.65fr; gap: 24px; align-items: start; }
.register-form { margin-top: 24px; }
.field { margin-bottom: 18px; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 600; }
.input {
  width: 100%; padding: 11px 12px;
  border: 1px solid var(--line); border-radius: 0;
  background: #fff; color: var(--ink); font: inherit; font-size: 14px;
}
.input:focus { outline: 2px solid var(--accent); outline-offset: -1px; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.field-hint { margin: 6px 0 0; color: var(--muted); font-size: 12px; line-height: 1.6; }
.form-alert { margin: 0 0 14px; padding: 10px 12px; border-left: 3px solid var(--accent); background: var(--paper); font-size: 13px; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 10px 16px; font: inherit; font-size: 13px; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.btn-block { display: block; width: 100%; }
.link { border: 0; background: none; padding: 0; color: var(--accent); cursor: pointer; font: inherit; font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.section-label { color: var(--accent); font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 16px; }
.register-note ol { margin: 0; padding-left: 20px; color: var(--ink-soft); font-size: 13px; line-height: 1.9; }
.register-note p { margin: 20px 0 0; font-size: 11px; }
.muted { color: var(--muted); }
@media (max-width: 900px) { .register-grid { grid-template-columns: 1fr; } }
</style>
