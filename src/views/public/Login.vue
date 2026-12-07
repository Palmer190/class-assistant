<template>
  <main class="login-wrap">
    <section class="login-hero">
      <div class="lh-brand">
        <span class="lh-mark">作</span>
        <span>课堂作业小助手 <span class="mono lh-version">/ V3.0</span></span>
      </div>
      <div class="lh-main">
        <p class="lh-kicker">Course Assignment Register</p>
        <h1 class="lh-title">把每一次<br><em>按时提交</em><br>都记在册上。</h1>
        <div class="lh-rule"></div>
        <p class="lh-desc">面向任课教师与在校学生的课堂作业管理台：布置、督促、提交、台账、计分，一条登记册走完。</p>
        <div class="lh-facts">
          <div class="lh-fact"><b>{{ studentCount }}</b><span>示意学生</span></div>
          <div class="lh-fact"><b>{{ homeworkCount }}</b><span>示意作业</span></div>
          <div class="lh-fact"><b>3</b><span>角色 / 管理员·教师·学生</span></div>
          <div class="lh-fact"><b>10 / 5 / −10</b><span>正常 / 补交 / 未交</span></div>
        </div>
      </div>
      <p class="lh-foot">示意数据 · 全部姓名学号为虚构 · 不对应任何真实个人</p>
    </section>

    <section class="login-panel">
      <div class="lp-top">
        <span class="lp-stamp">2026–2027 · 第一学期</span>
        <router-link class="link" to="/guide">先看原型导览 →</router-link>
      </div>

      <h1 class="lp-head">登录工作台</h1>
      <p class="lp-sub">管理员、教师、学生共用同一份示意数据，只填账号即可进入对应端。</p>
      <p class="lp-rule">账号规则：A 开头 = 管理员 · T 开头 = 教师工号 · 纯数字 = 学生学号，无需选择身份。</p>

      <form @submit.prevent="onSubmit">
        <div class="field">
          <label for="login-account">账号（工号 / 学号）</label>
          <input
            id="login-account"
            v-model.trim="session.loginAccount"
            class="input mono"
            type="text"
            placeholder="如 T2026001 / 20230304 / A2026001"
            autocomplete="off"
          >
          <p class="field-hint">当前识别身份：<b>{{ roleLabel }}</b> · 系统按账号前缀自动识别。</p>
        </div>

        <div class="field">
          <label for="login-password">登录密码</label>
          <input
            id="login-password"
            v-model="session.loginPassword"
            class="input"
            type="password"
            autocomplete="off"
          >
          <p class="field-hint">演示：教师 T2026001 / demo1234 · 学生 20230304 / 20230304 · 管理员 A2026001 / admin888。</p>
        </div>

        <div v-if="store.toast" class="login-alert" role="status">{{ store.toast }}</div>

        <button class="btn btn-primary btn-block login-submit" type="submit">以{{ roleLabel }}身份登录 →</button>
      </form>

      <div class="lp-links">
        <button type="button" class="link" @click="fill('T2026001', 'demo1234')">填教师</button>
        <button type="button" class="link" @click="fill('20230304', '20230304')">填学生</button>
        <button type="button" class="link" @click="fill('A2026001', 'admin888')">填管理员</button>
      </div>
      <div class="lp-links">
        <router-link class="link" to="/register-teacher">还没有账号？教师注册 →</router-link>
        <button type="button" class="link" @click="fill('T2026003', 'demo1234')">用待审核工号体验（将被拦截）</button>
      </div>
      <div class="lp-links">
        <button type="button" class="link" @click="resetDemo">重置为初始示例数据</button>
        <span class="mono muted">DEMO / NO REAL DATA</span>
      </div>

      <p class="lp-note">本原型为产品设计参考稿，所有姓名、工号、学号、手机号、密码与分数均为虚构示意值，具体实施请结合学校教务与合规要求确认。</p>
    </section>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import { SPEC } from '../../data/seed.js'
import { roleByAccount } from '../../utils/ids.js'

// 路由模块反向引用视图，故此处不导入 ROLE_HOME，避免循环依赖。
const HOME = { admin: '/a-dash', teacher: '/t-dash', student: '/s-home' }
const ROLE_LABEL = { admin: '管理员', teacher: '教师', student: '学生' }

const store = useAppStore()
const router = useRouter()

function ensureSession() {
  if (!store.S) store.S = { role: '', loginAccount: 'T2026001', loginPassword: '' }
  return store.S
}
ensureSession()

// 表单直接绑定到会话对象上的 loginAccount / loginPassword 字段。
const session = computed(() => ensureSession())
const roleLabel = computed(() => ROLE_LABEL[roleByAccount(session.value.loginAccount)] || '教师')

function fill(account, password) {
  session.value.loginAccount = account
  session.value.loginPassword = password
}

async function onSubmit() {
  const ok = store.login(session.value.loginAccount, session.value.loginPassword)
  if (ok) await router.push(HOME[store.S.role] || '/t-dash')
}

function resetDemo() {
  store.resetDemo()
  ensureSession()
}

const studentCount = SPEC.students.length
const homeworkCount = SPEC.homeworks.length
</script>

<style scoped>
.login-wrap {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  min-height: calc(100vh - 44px);
}

.login-hero {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 36px 48px;
  background: var(--ink);
  color: var(--sidebarText);
}
.lh-brand { display: flex; align-items: center; gap: 10px; font-size: 15px; }
.lh-mark {
  display: grid; place-items: center;
  width: 30px; height: 30px;
  border: 1px solid var(--sidebarText);
  font-family: "Songti SC", serif; font-size: 17px;
}
.lh-version { opacity: 0.5; font-size: 11px; }
.lh-main { margin: auto 0; padding: 32px 0; }
.lh-kicker { margin: 0 0 12px; color: #D9705A; font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase; }
.lh-title {
  margin: 0;
  font-family: "Songti SC", "Source Han Serif SC", serif;
  font-size: clamp(36px, 3.6vw, 56px); line-height: 1.25;
}
.lh-title em { color: #E9B44C; font-style: normal; }
.lh-rule { width: 64px; height: 3px; margin: 24px 0; background: #D9705A; }
.lh-desc { max-width: 460px; margin: 0; color: #CFC7B8; font-size: 14px; line-height: 1.9; }
.lh-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 24px; margin-top: 40px; max-width: 460px; }
.lh-fact { display: flex; flex-direction: column; gap: 4px; border-top: 1px solid #6B655A; padding-top: 10px; }
.lh-fact b { font-family: "DM Mono", "JetBrains Mono", monospace; font-size: 20px; }
.lh-fact span { color: #A9A295; font-size: 12px; }
.lh-foot { margin: 0; color: #8E887C; font-size: 12px; }

.login-panel { padding: 40px clamp(32px, 5vw, 84px); background: var(--surface); }
.lp-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.lp-stamp { color: var(--muted); font-size: 12px; letter-spacing: 0.08em; }
.lp-head { margin: 28px 0 6px; font-family: "Songti SC", serif; font-size: 30px; }
.lp-sub { margin: 0; color: var(--ink-soft); font-size: 14px; }
.lp-rule { margin: 16px 0 24px; padding: 10px 12px; border-left: 3px solid var(--accent); background: var(--paper); color: var(--ink-soft); font-size: 12px; }
.field { margin-bottom: 20px; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 600; }
.input {
  width: 100%; padding: 11px 12px;
  border: 1px solid var(--line); border-radius: 0;
  background: #fff; color: var(--ink); font: inherit; font-size: 14px;
}
.input:focus { outline: 2px solid var(--accent); outline-offset: -1px; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.field-hint { margin: 6px 0 0; color: var(--muted); font-size: 12px; line-height: 1.6; }
.field-hint b { color: var(--accent); }
.login-alert { margin: 0 0 16px; padding: 10px 12px; border-left: 3px solid var(--accent); background: var(--paper); font-size: 13px; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 10px 16px; font: inherit; font-size: 13px; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.btn-block { display: block; width: 100%; }
.login-submit { margin-top: 4px; padding: 13px 16px; }
.link { border: 0; background: none; padding: 0; color: var(--accent); cursor: pointer; font: inherit; font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.lp-links { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; margin-top: 16px; }
.muted { color: var(--muted); }
.lp-note { margin: 28px 0 0; padding-top: 14px; border-top: 1px solid var(--line); color: var(--muted); font-size: 11px; line-height: 1.7; }

@media (max-width: 900px) {
  .login-wrap { grid-template-columns: 1fr; }
  .login-hero { padding: 28px; }
}
</style>
