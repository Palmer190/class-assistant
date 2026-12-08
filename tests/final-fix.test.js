// tests/final-fix.test.js — whole-branch review 两项 Important 修复的回归测试
import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import { useAppStore } from '../src/stores/index.js'

function freshPinia() {
  const pinia = createPinia()
  setActivePinia(pinia)
  return pinia
}

async function routerWith(name, component) {
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: `/${name}`, name, component }]
  })
}

describe('Finding 1: 全局 Toast 在 App root 只挂载一次', () => {
  it('App shell contains exactly one Toast component and one toast host', async () => {
    const pinia = freshPinia()
    const router = await routerWith('t-dash', { template: '<div>teacher home</div>' })
    await router.push('/t-dash')
    await router.isReady()
    const App = (await import('../src/App.vue')).default
    const Toast = (await import('../src/components/Toast.vue')).default
    const w = mount(App, { global: { plugins: [pinia, router] } })
    await flushPromises()
    expect(w.findAllComponents(Toast).length).toBe(1)
    expect(w.findAll('.toast-host').length).toBe(1)
    w.unmount()
  })

  it('admin page inside App shell renders the error written to store.toast', async () => {
    const pinia = freshPinia()
    const ARequests = (await import('../src/views/admin/ARequests.vue')).default
    const router = await routerWith('a-requests', ARequests)
    await router.push('/a-requests')
    await router.isReady()
    const App = (await import('../src/App.vue')).default
    const w = mount(App, { global: { plugins: [pinia, router] } })
    await flushPromises()
    expect(w.text()).toContain('教师注册审核')
    expect(w.findAllComponents((await import('../src/components/Toast.vue')).default).length).toBe(1)

    // 空驳回原因：ARequests 只写 store.toast，必须由 App shell 的全局 Toast 呈现。
    const reject = w.findAll('button').find((b) => b.text().trim() === '驳回')
    expect(reject).toBeTruthy()
    await reject.trigger('click')
    const confirm = w.findAll('button').find((b) => b.text().trim() === '确认驳回')
    expect(confirm).toBeTruthy()
    await confirm.trigger('click')
    await flushPromises()

    const store = useAppStore(pinia)
    expect(store.toast).toContain('驳回原因')
    expect(w.findAll('.toast').length).toBe(1)
    expect(w.find('.toast').text()).toContain('驳回原因')
    expect(w.findAll('.toast-host').length).toBe(1)
    w.unmount()
  })

  it('public pages have no inline toast; App shell still shows exactly one global toast', async () => {
    const pinia = freshPinia()
    const store = useAppStore(pinia)
    const Login = (await import('../src/views/public/Login.vue')).default
    const RegisterTeacher = (await import('../src/views/public/RegisterTeacher.vue')).default
    const Guide = (await import('../src/views/public/Guide.vue')).default
    // 用完整路由表，避免 Guide 的 21 条直达链接触发 Vue Router 未匹配告警。
    const router = (await import('../src/router/index.js')).default
    await router.push('/login')
    await router.isReady()

    const marker = '账号或密码错误，或账号尚未启用'
    store.toast = marker
    for (const V of [Login, RegisterTeacher, Guide]) {
      const v = mount(V, { global: { plugins: [pinia, router] } })
      expect(v.text()).not.toContain(marker)
      expect(v.findAll('.toast').length).toBe(0)
      v.unmount()
    }

    const App = (await import('../src/App.vue')).default
    const w = mount(App, { global: { plugins: [pinia, router] } })
    await flushPromises()
    expect(w.findAll('.toast').length).toBe(1)
    expect(w.findAll('.toast-host').length).toBe(1)
    expect(w.find('.toast').text()).toContain(marker)
    w.unmount()
  })
})

describe('Finding 2: 饼图 / 图例 / 圆心共用同一分母', () => {
  it('pie segment percentages sum to 100 and equal the legend percentages', async () => {
    const pinia = freshPinia()
    const store = useAppStore(pinia)
    // HW-03 + HW-CS-02：6/3/3/8 人次，总 20；百分比 30/15/15/40 恰好合计 100。
    store.DB.homeworks = store.DB.homeworks.filter((h) => ['HW-03', 'HW-CS-02'].includes(h.id))
    const router = await routerWith('t-stats', { template: '<div />' })
    await router.push('/t-stats')
    await router.isReady()
    const S = (await import('../src/views/teacher/TStats.vue')).default
    const w = mount(S, { global: { plugins: [pinia, router] } })
    await flushPromises()

    const { summary, legend, pieSegments } = w.vm
    expect(summary.total).toBe(20)
    expect(legend.map((s) => s.key)).toEqual(['on_time', 'late', 'missing', 'not_submitted'])
    expect(legend.map((s) => s.pct)).toEqual([30, 15, 15, 40])
    expect(legend.reduce((n, s) => n + s.pct, 0)).toBe(100)
    expect(pieSegments.length).toBe(4)
    expect(pieSegments.map((s) => s.pct)).toEqual(legend.map((s) => s.pct))
    // 扇区角度 = 人次 / summary.total × 360°，故各段人次之和必须等于圆心分母。
    expect(pieSegments.reduce((n, s) => n + s.value, 0)).toBe(summary.total)
    expect(w.find('.pie__total').text()).toBe(String(summary.total))
    expect(w.findAll('.legend__item').length).toBe(4)
    expect(w.findAll('.pie__slice').length).toBe(4)
    expect(w.text()).toContain('未提交/未计分')
    w.unmount()
  })

  it('all-not-submitted scope renders one neutral full circle at 100%', async () => {
    const pinia = freshPinia()
    const store = useAppStore(pinia)
    store.DB.homeworks = store.DB.homeworks.filter((h) => h.id === 'HW-05')
    const router = await routerWith('t-stats', { template: '<div />' })
    await router.push('/t-stats')
    await router.isReady()
    const S = (await import('../src/views/teacher/TStats.vue')).default
    const w = mount(S, { global: { plugins: [pinia, router] } })
    await flushPromises()

    const { summary, legend, pieSegments } = w.vm
    expect(summary.total).toBe(12)
    expect(legend.map((s) => s.pct)).toEqual([0, 0, 0, 100])
    expect(pieSegments.length).toBe(1)
    expect(pieSegments[0].key).toBe('not_submitted')
    expect(pieSegments[0].full).toBe(true)
    expect(w.findAll('.pie__slice').length).toBe(1)
    w.unmount()
  })
})
