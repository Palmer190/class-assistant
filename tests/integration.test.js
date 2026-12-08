// tests/integration.test.js — Task 12: 跨三端集成验收 + 已知缺陷锁定
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import { useAppStore } from '../src/stores/index.js'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

function freshPinia() {
  const pinia = createPinia()
  setActivePinia(pinia)
  return pinia
}

async function memoryRouter(routes) {
  return createRouter({
    history: createMemoryHistory(),
    routes: routes || [{ path: '/', name: 'home', component: { template: '<div />' } }]
  })
}

function studentRoutes() {
  return ['s-home', 's-detail', 's-grades', 's-profile'].map((name) => ({
    path: '/' + name, name, component: { template: '<div />' }
  }))
}

describe('Task 12 集成验收', () => {
  // brief Step 1 精确测试：学生提交 → 教师台账与统计同步。
  it('student submit reflects in teacher ledger and stats', () => {
    const s = useAppStore()
    const before = s.ledgerOf('HW-03').rows.find((r) => r.studentId === 'S12').score
    s.login('20230304', '20230304')
    s.submitHomework('HW-03', [{ name: '补交.pdf' }])
    const after = s.ledgerOf('HW-03').rows.find((r) => r.studentId === 'S12').score
    expect(before).toBe(-10)
    expect(after).toBe(5)
    // 45 + 15 增量；store.statsSummary 的第二个参数（db）为兼容调用方，实际用 this.DB。
    expect(s.statsSummary(['HW-03'], s.DB).scoreSum).toBe(60)
  })

  // brief Step 1 精确测试：resetDemo 恢复基线。
  it('resetDemo restores baseline', () => {
    const s = useAppStore()
    s.deleteSms('SMS-001')
    s.resetDemo()
    expect(s.DB.smsLog.length).toBe(3)
    expect(s.ledgerOf('HW-03').rows.find((r) => r.studentId === 'S12').score).toBe(-10)
  })

  // Part C：锁定缺陷 #1（ADash 默认槽位按钮不渲染）。
  it('admin dash renders the 去审核 header action', async () => {
    const pinia = freshPinia()
    const router = await memoryRouter([{ path: '/a-dash', name: 'a-dash', component: { template: '<div />' } }])
    await router.push('/a-dash')
    const ADash = (await import('../src/views/admin/ADash.vue')).default
    const w = mount(ADash, { global: { plugins: [router, pinia] } })
    const btn = w.findAll('button').find((b) => b.text().includes('去审核'))
    expect(btn).toBeTruthy()
    expect(w.text()).toContain('去审核')
    w.unmount()
  })

  // 锁定缺陷 #2（汇总模式下同一学生跨作业重复 key）。
  it('summary ledger filtering emits no Vue duplicate-key warnings', async () => {
    const pinia = freshPinia()
    const router = await memoryRouter([{ path: '/t-list', name: 't-list', component: { template: '<div />' } }])
    await router.push('/t-list')
    const TList = (await import('../src/views/teacher/TList.vue')).default
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const w = mount(TList, { global: { plugins: [router, pinia] } })
    await flushPromises()
    const stateSelect = w.findAll('select')[1]
    for (const value of ['on_time', 'missing', 'all']) {
      await stateSelect.setValue(value)
      await flushPromises()
    }
    const warnings = warn.mock.calls.map((args) => args.join(' ')).join('\n')
    warn.mockRestore()
    expect(warnings).not.toContain('Duplicate keys')
    expect(warnings).not.toContain('[Vue warn]')
    w.unmount()
  })

  // 锁定缺陷 #3（SGrades 的“已扣 -20 分”双负号）。
  it('grades shows missing deduction as a positive absolute value', async () => {
    const pinia = freshPinia()
    const s = useAppStore(pinia)
    expect(s.login('20230304', '20230304')).toBe(true)
    const router = await memoryRouter(studentRoutes())
    await router.push('/s-grades')
    const G = (await import('../src/views/student/SGrades.vue')).default
    const w = mount(G, { global: { plugins: [router, pinia] } })
    expect(w.text()).toContain('已扣 20 分')
    expect(w.text()).not.toContain('已扣 -20')
    w.unmount()
  })

  // 锁定缺陷 #4（已补交仍显示上传区/确认按钮）。
  it('closed homework with an existing late submission is view-only', async () => {
    const pinia = freshPinia()
    const s = useAppStore(pinia)
    expect(s.login('20230304', '20230304')).toBe(true)
    s.submitHomework('HW-03', [{ name: '补交.pdf' }])
    expect(s.DB.submissions['HW-03'].S12.state).toBe('late')
    const router = await memoryRouter(studentRoutes())
    await router.push({ name: 's-detail', query: { hw: 'HW-03' } })
    const D = (await import('../src/views/student/SDetail.vue')).default
    const UZ = (await import('../src/components/UploadZone.vue')).default
    const w = mount(D, { global: { plugins: [router, pinia] } })
    expect(w.findComponent(UZ).exists()).toBe(false)
    expect(w.find('[data-act="confirm"]').exists()).toBe(false)
    expect(w.text()).toContain('已提交文件')
    expect(w.text()).toContain('补交.pdf')
    w.unmount()
  })

  // 锁定缺陷 #6（活跃学期不是列表第一项时，UI 与提交学期不一致）。
  it('new course defaults to the active term even when it is not first', async () => {
    const pinia = freshPinia()
    const s = useAppStore(pinia)
    s.DB.terms[0].active = false
    s.DB.terms[1].active = true
    const router = await memoryRouter([{ path: '/t-termcourse', name: 't-termcourse', component: { template: '<div />' } }])
    await router.push('/t-termcourse')
    const T = (await import('../src/views/teacher/TTermCourse.vue')).default
    const w = mount(T, { global: { plugins: [router, pinia] } })
    expect(w.find('select').element.value).toBe('T-02')
    const form = w.findAll('form.form-row')[1]
    const inputs = form.findAll('input')
    await inputs[0].setValue('测试课程')
    await inputs[1].setValue('TEST-2026')
    await form.trigger('submit')
    const added = s.DB.courses.find((c) => c.code === 'TEST-2026')
    expect(added).toBeTruthy()
    expect(added.termId).toBe('T-02')
    w.unmount()
  })
})
