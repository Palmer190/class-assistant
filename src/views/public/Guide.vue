<template>
  <main class="guide-page">
    <header class="guide-hero">
      <div class="gh-inner">
        <p class="gh-kicker">Prototype Guide · V3.0</p>
        <h1 class="gh-title">课堂作业小助手<br>原型导览</h1>
        <p class="gh-desc">管理员、教师、学生三类角色共用同一份示意数据；所有导航、审核、筛选、统计、上传与删除操作均可点击，结果实时反映到其他角色端。</p>
        <div class="gh-actions">
          <router-link class="btn btn-primary" to="/a-dash">以管理员身份开始 →</router-link>
          <router-link class="btn btn-outline" to="/t-dash">以教师身份开始</router-link>
          <router-link class="btn btn-outline" to="/s-home">以学生身份开始</router-link>
          <router-link class="btn btn-ghost" to="/login">返回登录页</router-link>
        </div>
      </div>
    </header>

    <div class="guide-body">
      <section class="card card-pad">
        <div class="section-label">演示路线 / Walkthrough</div>
        <article v-for="route in routes" :key="route.id" class="route-row">
          <span class="route-id mono">{{ route.id }}</span>
          <div>
            <h3>{{ route.name }}</h3>
            <p>{{ route.desc }}</p>
            <div class="route-links">
              <router-link v-for="link in route.links" :key="link.to" class="link" :to="link.to">{{ link.label }} →</router-link>
            </div>
          </div>
        </article>
      </section>

      <section class="card card-pad">
        <div class="section-label">21 页直达 / All Pages</div>
        <div class="table-scroll">
          <table class="page-table">
            <thead>
              <tr><th>#</th><th>页面 ID</th><th>名称</th><th>角色</th><th>说明</th><th>直达</th></tr>
            </thead>
            <tbody>
              <tr v-for="(page, index) in pages" :key="page.id">
                <td class="mono">{{ String(index + 1).padStart(2, '0') }}</td>
                <td class="mono">{{ page.id }}</td>
                <td>{{ page.title }}</td>
                <td>{{ roleNames[page.role] || page.role }}</td>
                <td class="page-nav">{{ page.nav }}</td>
                <td><router-link class="link" :to="`/${page.id}`">打开 →</router-link></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="guide-reset">
          <button type="button" class="btn" @click="resetDemo">重置演示</button>
          <span class="mono muted" role="status">{{ store.toast }}</span>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { useAppStore } from '../../stores/index.js'
import { SPEC } from '../../data/seed.js'

const store = useAppStore()
const pages = SPEC.pages
const roleNames = { public: '公共', admin: '管理员', teacher: '教师', student: '学生' }

// 未登录时点击页面链接会被路由守卫带回登录页，属预期行为。
const routes = [
  {
    id: 'A',
    name: '注册审核闭环',
    desc: '教师提交注册申请 → 管理员批准 → 短信确认与留痕 → 用工号登录教师端。',
    links: [
      { to: '/register-teacher', label: '教师注册' },
      { to: '/a-requests', label: '注册审核' },
      { to: '/a-sms', label: '短信记录' }
    ]
  },
  {
    id: 'B',
    name: '教师布置统计',
    desc: '学期课程与课程名单 → 作业设置 → 本次台账 → 单次作业与整门课程提交统计。',
    links: [
      { to: '/t-termcourse', label: '学期课程' },
      { to: '/t-setup', label: '作业设置' },
      { to: '/t-ledger', label: '台账' },
      { to: '/t-stats', label: '统计' }
    ]
  },
  {
    id: 'C',
    name: '学生提交闭环',
    desc: '学生登录 → 作业中心查找 → 详情上传 / 删除 / 重交 → 我的成绩查询。',
    links: [
      { to: '/s-home', label: '作业中心' },
      { to: '/s-detail', label: '作业详情' },
      { to: '/s-grades', label: '我的成绩' }
    ]
  }
]

function resetDemo() {
  store.resetDemo()
}
</script>

<style scoped>
.guide-hero { background: var(--ink); color: var(--sidebarText); padding: 44px 32px 40px; }
.gh-inner { max-width: 1160px; margin: 0 auto; }
.gh-kicker { margin: 0 0 12px; color: #D9705A; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; }
.gh-title { margin: 0; font-family: "Songti SC", "Source Han Serif SC", serif; font-size: 36px; line-height: 1.3; }
.gh-desc { max-width: 720px; margin: 16px 0 0; color: #CFC7B8; font-size: 14px; line-height: 1.8; }
.gh-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
.btn { cursor: pointer; border: 1px solid var(--ink); padding: 10px 16px; font: inherit; font-size: 13px; text-decoration: none; }
.btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
.btn-outline { background: transparent; border-color: #6B655A; color: var(--sidebarText); }
.btn-ghost { background: transparent; border-color: transparent; color: var(--sidebarText); text-decoration: underline; }
.guide-body { max-width: 1160px; margin: 0 auto; padding: 28px 32px 48px; display: grid; gap: 24px; }
.card { background: var(--surface); border: 1px solid var(--line); }
.card-pad { padding: 24px; }
.section-label { color: var(--accent); font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 18px; }
.route-row { display: grid; grid-template-columns: 36px 1fr; gap: 14px; padding: 14px 0; border-top: 1px solid var(--line); }
.route-id { color: var(--accent); font-size: 16px; }
.route-row h3 { margin: 0 0 4px; font-size: 15px; }
.route-row p { margin: 0; color: var(--ink-soft); font-size: 13px; line-height: 1.7; }
.route-links { display: flex; flex-wrap: wrap; gap: 8px 16px; margin-top: 8px; }
.link { color: var(--accent); font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.table-scroll { overflow-x: auto; }
.page-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.page-table th, .page-table td { padding: 8px 10px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
.page-table th { background: var(--paper); color: var(--ink-soft); font-weight: 600; white-space: nowrap; }
.page-nav { color: var(--muted); min-width: 280px; }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
.guide-reset { display: flex; align-items: center; gap: 14px; margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--line); font-size: 12px; }
</style>
