// tests/views/smoke.test.js — Task 5: 路由守卫 + 通用组件挂载
import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { useAppStore } from '../../src/stores/index.js'

describe('Task 5 view-layer foundation', () => {
  it('guest cannot reach teacher route', async () => {
    const { default: router } = await import('../../src/router/index.js')
    expect(router.resolve('/t-dash').meta.roles).toContain('teacher')
  })

  it('UploadZone is a label wrapping input so any click opens picker', async () => {
    const { mount } = await import('@vue/test-utils')
    const UZ = (await import('../../src/components/UploadZone.vue')).default
    const w = mount(UZ)
    expect(w.element.tagName).toBe('LABEL')
    expect(w.find('input[type=file]').exists()).toBe(true)
  })

  it('router exposes 21 named page routes with role metadata', async () => {
    const { default: router } = await import('../../src/router/index.js')
    const pages = router.getRoutes().filter((r) => r.name && !String(r.name).includes('pathMatch'))
    expect(pages.length).toBe(21)
    expect(pages.every((r) => r.path === `/${r.name}`)).toBe(true)
    expect(pages.every((r) => Array.isArray(r.meta.roles) && r.meta.roles.length === 1)).toBe(true)
    expect(router.resolve('/login').meta.roles).toContain('public')
  })

  it('guard sends guest to login and wrong role to its own home', async () => {
    const { default: router } = await import('../../src/router/index.js')
    const { useAppStore } = await import('../../src/stores/index.js')
    setActivePinia(createPinia())
    const store = useAppStore()
    await router.push('/t-dash')
    expect(router.currentRoute.value.path).toBe('/login')
    store.S = { role: 'teacher', id: 'T2026001', name: '李文渊' }
    await router.push('/a-dash')
    expect(router.currentRoute.value.path).toBe('/t-dash')
    await router.push('/t-dash')
    expect(router.currentRoute.value.path).toBe('/t-dash')
    store.S = null
  })

  it('UploadZone emits the FileList and reacts to Enter/Space', async () => {
    const UZ = (await import('../../src/components/UploadZone.vue')).default
    const w = mount(UZ)
    const input = w.find('input[type=file]')
    expect(w.element.getAttribute('tabindex')).toBe('0')
    const clickSpy = vi.spyOn(input.element, 'click').mockImplementation(() => {})
    await w.trigger('keydown.enter')
    await w.trigger('keydown.space')
    expect(clickSpy).toHaveBeenCalledTimes(2)
    const fake = { length: 1, 0: { name: 'a.pdf' } }
    Object.defineProperty(input.element, 'files', { configurable: true, value: fake })
    await input.trigger('change')
    expect(w.emitted('files')[0][0]).toBe(fake)
  })

  it('ScopeFilter has three selects and v-model hw sum option', async () => {
    const SF = (await import('../../src/components/ScopeFilter.vue')).default
    const w = mount(SF, {
      props: { modelValue: { term: '', course: '', hw: 'all' } },
      global: { plugins: [createPinia()] }
    })
    expect(w.findAll('select').length).toBe(3)
    expect(w.text()).toContain('全部作业（汇总）')
    await w.findAll('select')[2].setValue('HW-03')
    expect(w.emitted('update:modelValue')[0][0].hw).toBe('HW-03')
  })

  it('ScopeFilter resets stale hw on term change even when course is 全部课程', async () => {
    // FR-13：course='' 时旧学期的 HW-03 不在新选项里，必须退回汇总口径。
    const SF = (await import('../../src/components/ScopeFilter.vue')).default
    const pinia = createPinia(); setActivePinia(pinia)
    const w = mount(SF, {
      props: { modelValue: { term: 'T-01', course: '', hw: 'HW-03' } },
      global: { plugins: [pinia] }
    })
    expect(w.findAll('select')[2].findAll('option').map((o) => o.element.value)).toContain('HW-03')
    await w.findAll('select')[0].setValue('T-02')
    const next = w.emitted('update:modelValue').at(-1)[0]
    expect(next.term).toBe('T-02')
    expect(next.course).toBe('')
    expect(next.hw).toBe('all')
    w.unmount()
  })

  it('ScopeFilter resets stale hw on course change', async () => {
    const SF = (await import('../../src/components/ScopeFilter.vue')).default
    const pinia = createPinia(); setActivePinia(pinia)
    const w = mount(SF, {
      props: { modelValue: { term: 'T-01', course: '', hw: 'HW-03' } },
      global: { plugins: [pinia] }
    })
    await w.findAll('select')[1].setValue('C02')
    const next = w.emitted('update:modelValue').at(-1)[0]
    expect(next.course).toBe('C02')
    expect(next.hw).toBe('all')
    w.unmount()
  })

  it('LedgerTable renders register rows with stamp states', async () => {
    const LT = (await import('../../src/components/LedgerTable.vue')).default
    const rows = [{
      studentId: 'S01', no: '20230101', name: '陈一诺', cls: '计科2301',
      state: 'on_time', at: '2026-11-09 20:14', files: ['a.pdf'], score: 10
    }]
    const w = mount(LT, { props: { rows } })
    expect(w.text()).toContain('序号')
    expect(w.text()).toContain('01')
    expect(w.text()).toContain('正常提交')
    expect(w.find('.stamp__block').exists()).toBe(true)
  })

  it('Modal honors v-model and footer slot; Toast shows store text', async () => {
    const Modal = (await import('../../src/components/Modal.vue')).default
    const Toast = (await import('../../src/components/Toast.vue')).default
    setActivePinia(createPinia())
    const m = mount(Modal, {
      props: { modelValue: true, title: '短信确认' },
      slots: { footer: '<button>发送</button>' }
    })
    expect(m.text()).toContain('发送')
    await m.find('.modal__close').trigger('click')
    expect(m.emitted('update:modelValue')[0][0]).toBe(false)
    const { useAppStore } = await import('../../src/stores/index.js')
    useAppStore().toast = '操作成功'
    const t = mount(Toast)
    expect(t.text()).toContain('操作成功')
    t.unmount()
  })

  it('persists deep DB changes and resetDemo clears the key', async () => {
    const { DB_KEY, useAppStore } = await import('../../src/stores/index.js')
    localStorage.clear()
    setActivePinia(createPinia())
    const s = useAppStore()
    s.initPersistence()
    expect(localStorage.getItem(DB_KEY)).toBeTruthy()
    s.DB.teachers[0].name = '持久化测试教师'
    expect(JSON.parse(localStorage.getItem(DB_KEY)).teachers[0].name).toBe('持久化测试教师')
    s.resetDemo()
    expect(JSON.parse(localStorage.getItem(DB_KEY)).teachers[0].name).toBe('李文渊')
    setActivePinia(createPinia())
    expect(useAppStore().DB.teachers[0].name).toBe('李文渊')
    localStorage.clear()
  })
})

// Task 6: 公共页面（Login / RegisterTeacher / Guide）
describe('Task 6 public views', () => {
  it('login page has single account field and three quick-fill links', async () => {
    const router = (await import('../../src/router/index.js')).default
    const Login = (await import('../../src/views/public/Login.vue')).default
    const w = mount(Login, { global: { plugins:[router, createPinia()] } })
    expect(w.findAll('input[type=text]').length).toBe(1)
    expect(w.text()).toContain('填教师'); expect(w.text()).toContain('填学生'); expect(w.text()).toContain('填管理员')
  })
  it('register page hides legacy blocks (FR-33)', async () => {
    const R = (await import('../../src/views/public/RegisterTeacher.vue')).default
    const w = mount(R, { global:{ plugins:[createPinia()] } })
    expect(w.text()).not.toContain('当前待审核申请')
    expect(w.text()).not.toContain('另一种开通方式')
  })
})

// Task 7: 管理员端五页
describe('Task 7 admin views', () => {
  function findButton(wrapper, text) {
    const found = wrapper.findAll('button').find((b) => b.text().trim() === text)
    if (!found) throw new Error(`button not found: ${text}`)
    return found
  }
  // 每项行为测试独占一个新 pinia，避免上一项的账号/短信状态泄漏。
  function freshPinia() {
    const pinia = createPinia()
    setActivePinia(pinia)
    return pinia
  }

  it('admin dash shows 4 KPIs and read-only ledger summary', async () => {
    const router = (await import('../../src/router/index.js')).default
    const D = (await import('../../src/views/admin/ADash.vue')).default
    const w = mount(D, { global:{ plugins:[router, createPinia()] } })
    expect(w.text()).toContain('待审核教师'); expect(w.text()).toContain('短信记录')
    expect(w.text()).toContain('台账') // 只读摘要
  })

  it('approval cancel produces no sms, send produces one', async () => {
    // 锁定视图接线：弹窗「取消」「确认发送」分别走 store 的 send=false / send=true。
    const pinia = freshPinia()
    const router = (await import('../../src/router/index.js')).default
    const { useAppStore } = await import('../../src/stores/index.js')
    const R = (await import('../../src/views/admin/ARequests.vue')).default
    const w = mount(R, { global:{ plugins:[router, pinia] } })
    const store = useAppStore(pinia)
    const before = store.smsCount

    await findButton(w, '批准').trigger('click')
    expect(w.find('textarea').element.value).toContain('登录号')
    await findButton(w, '取消').trigger('click')
    expect(store.smsCount).toBe(before)
    expect(store.DB.teachers.find((t) => t.no === 'T2026003').status).toBe('active')

    await findButton(w, '批准').trigger('click')
    await findButton(w, '确认发送').trigger('click')
    expect(store.smsCount).toBe(before + 1)
    expect(store.DB.smsLog.at(-1).type).toBe('approve')
  })

  it('reject with empty reason is blocked and writes no sms', async () => {
    // 锁定驳回原因必填：空原因不能改变账号状态，也不能产生短信。
    const pinia = freshPinia()
    const router = (await import('../../src/router/index.js')).default
    const { useAppStore } = await import('../../src/stores/index.js')
    const R = (await import('../../src/views/admin/ARequests.vue')).default
    const w = mount(R, { global:{ plugins:[router, pinia] } })
    const store = useAppStore(pinia)
    const before = store.smsCount

    await findButton(w, '驳回').trigger('click')
    expect(w.find('textarea').element.value).toBe('')
    await findButton(w, '确认驳回').trigger('click')
    expect(store.toast).toContain('驳回原因')
    expect(store.DB.teachers.find((t) => t.no === 'T2026003').status).toBe('pending')
    expect(store.smsCount).toBe(before)
  })

  it('password reset to student number still writes a reset sms', async () => {
    // 锁定 reset 不设门禁：notify=false 仍由 store 生成 reset 记录。
    const pinia = freshPinia()
    const router = (await import('../../src/router/index.js')).default
    const { useAppStore } = await import('../../src/stores/index.js')
    const P = (await import('../../src/views/admin/APasswords.vue')).default
    const w = mount(P, { global:{ plugins:[router, pinia] } })
    const store = useAppStore(pinia)
    const before = store.smsCount

    await findButton(w.findAll('tbody tr')[0], '重置为学号').trigger('click')
    expect(store.smsCount).toBe(before + 1)
    const record = store.DB.smsLog.at(-1)
    expect(record.type).toBe('reset')
    expect(record.content).toContain('20230101')
  })

  it('sms delete removes one record and keeps smsCount in sync', async () => {
    // 锁定逐条删除按钮与 smsCount 的同步。
    const pinia = freshPinia()
    const router = (await import('../../src/router/index.js')).default
    const { useAppStore } = await import('../../src/stores/index.js')
    const S = (await import('../../src/views/admin/ASms.vue')).default
    const w = mount(S, { global:{ plugins:[router, pinia] } })
    const store = useAppStore(pinia)
    const before = store.smsCount

    await findButton(w.findAll('tbody tr')[0], '删除').trigger('click')
    expect(store.smsCount).toBe(before - 1)
    expect(store.DB.smsLog.length).toBe(before - 1)
  })
})

// Task 8: 教师工作台与学期课程
describe('Task 8 teacher dash and term/course views', () => {
  it('teacher dash has 4 quick icons in header and no card section', async () => {
    const router = (await import('../../src/router/index.js')).default
    const D = (await import('../../src/views/teacher/TDash.vue')).default
    const w = mount(D, { global:{ plugins:[router, createPinia()] } })
    expect(w.text()).toContain('作业管理与关闭')
    expect(w.text()).toContain('提交统计图表')
    expect(w.text()).toContain('学生名单')
    expect(w.text()).toContain('配置作业')
    expect(w.text()).not.toContain('快捷操作')
  })
  it('new course auto-creates empty roster', async () => {
    const { setActivePinia, createPinia } = await import('pinia')
    setActivePinia(createPinia())
    const { useAppStore } = await import('../../src/stores/index.js')
    const s = useAppStore()
    s.addCourse('T-01','测试课程','TEST-1')
    const c = s.DB.courses.find(c=>c.code==='TEST-1')
    expect(s.DB.courseRosters[c.id]).toEqual([])
  })
})

// Task 9: 教师作业管理、设置与名单
describe('Task 9 teacher works, setup and roster', () => {
  it('setup page has no term/course creation blocks (FR-17)', async () => {
    const router = (await import('../../src/router/index.js')).default
    const S = (await import('../../src/views/teacher/TSetup.vue')).default
    const w = mount(S, { global:{ plugins:[router, createPinia()] } })
    expect(w.text()).toContain('名单来源')
    expect(w.text()).not.toContain('新增学期')
    expect(w.text()).not.toContain('保存前核对')
  })
  it('close time before open time is rejected', () => {
    setActivePinia(createPinia())
    const s = useAppStore()
    expect(()=>s.addHomework({ name:'X', openAt:'2026-11-10 10:00', closeAt:'2026-11-09 10:00' })).toThrow()
  })
  it('works page close actions write terminal modes and clock toggle is labelled', async () => {
    const router = (await import('../../src/router/index.js')).default
    const W = (await import('../../src/views/teacher/TWorks.vue')).default
    const pinia = createPinia(); setActivePinia(pinia)
    const w = mount(W, { global:{ plugins:[router, pinia] } })
    const store = useAppStore(pinia)
    expect(w.text()).toContain('未开始')
    expect(w.text()).toContain('已关闭·手动')

    const hw04 = w.find('[data-hw="HW-04"]')
    await hw04.find('[data-act="close-manual"]').trigger('click')
    expect(store.DB.homeworks.find(h => h.id === 'HW-04').status).toBe('closed_manual')
    expect(store.DB.homeworks.find(h => h.id === 'HW-04').closeMode).toBe('manual')

    const hwcs = w.find('[data-hw="HW-CS-02"]')
    await hwcs.find('[data-act="close-auto"]').trigger('click')
    const closed = store.DB.homeworks.find(h => h.id === 'HW-CS-02')
    expect(closed.status).toBe('closed_auto')
    expect(closed.closeMode).toBe('auto')

    await w.find('[data-act="clock"]').trigger('click')
    expect(w.find('[data-act="clock"]').text()).toContain('after')
  })
  it('setup roster-source switch copies course roster then clears the override', async () => {
    const router = (await import('../../src/router/index.js')).default
    const S = (await import('../../src/views/teacher/TSetup.vue')).default
    const pinia = createPinia(); setActivePinia(pinia)
    const w = mount(S, { global:{ plugins:[router, pinia] } })
    const store = useAppStore(pinia)
    const courseIds = store.DB.courseRosters[store.DB.courses[0].id]
    const sourceSelect = w.findAll('select')[2]
    await sourceSelect.setValue('override')
    expect(store.DB.homeworkRosters.__draft__).toEqual(courseIds)
    await sourceSelect.setValue('course')
    expect(store.DB.homeworkRosters.__draft__).toBeUndefined()
  })
  it('roster skips duplicate 学号, keeps account on removal and counts upload', async () => {
    const router = (await import('../../src/router/index.js')).default
    const R = (await import('../../src/views/teacher/TRoster.vue')).default
    const UZ = (await import('../../src/components/UploadZone.vue')).default
    const pinia = createPinia(); setActivePinia(pinia)
    const w = mount(R, { global:{ plugins:[router, pinia] } })
    const store = useAppStore(pinia)
    expect(w.text()).toContain('••••')

    const form = w.find('form.form-row')
    const inputs = form.findAll('input')
    await inputs[0].setValue('20230101')
    await inputs[1].setValue('重复学生')
    await form.trigger('submit')
    expect(store.toast).toContain('已跳过')
    expect(store.DB.students.length).toBe(12)

    const before = store.DB.students.length
    await w.find('[data-act="remove"]').trigger('click')
    expect(store.DB.courseRosters.C01.length).toBe(11)
    expect(store.DB.students.length).toBe(before)
    expect(store.DB.studentPasswords.S01).toBeTruthy()

    w.findComponent(UZ).vm.$emit('files', [{
      name: 'list.csv',
      text: async () => '学号,姓名,班级\n20230102,重复,班级\n20230113,新增甲,计科2301\n20230114,新增乙,计科2301'
    }])
    await flushPromises()
    expect(w.find('[data-act="upload-result"]').text()).toContain('成功 2，跳过 1')
  })
  it('hw-roster add only writes homeworkRosters, never the course roster', async () => {
    const router = (await import('../../src/router/index.js')).default
    const R = (await import('../../src/views/teacher/TRoster.vue')).default
    const pinia = createPinia(); setActivePinia(pinia)
    const w = mount(R, { global:{ plugins:[router, pinia] } })
    const store = useAppStore(pinia)
    const selects = w.findAll('select')
    await selects[2].setValue('hw')     // 名单类型 → 单次作业
    await w.findAll('select')[3].setValue('HW-04')

    const beforeCourse = [...store.DB.courseRosters.C01]
    const form = w.find('form.form-row')
    const inputs = form.findAll('input')
    await inputs[0].setValue('20230115')
    await inputs[1].setValue('独立名单同学')
    await form.trigger('submit')

    const added = store.DB.students.find(s => s.no === '20230115')
    expect(added).toBeTruthy()
    expect(store.DB.homeworkRosters['HW-04']).toContain(added.id)
    expect(store.DB.courseRosters.C01).toEqual(beforeCourse)
    expect(store.DB.studentPasswords[added.id].current).toBe('20230115')

    // Minor：换课程后原作业失效，hw 选择应清空。
    await w.findAll('select')[1].setValue('C02')
    expect(w.findAll('select')[3].element.value).toBe('')
  })
  it('setup draft override is removed on unmount and re-copied on re-entry', async () => {
    const router = (await import('../../src/router/index.js')).default
    const S = (await import('../../src/views/teacher/TSetup.vue')).default
    const pinia = createPinia(); setActivePinia(pinia)
    const w = mount(S, { global:{ plugins:[router, pinia] } })
    const store = useAppStore(pinia)
    const courseId = store.DB.courses[0].id
    await w.findAll('select')[2].setValue('override')
    expect(store.DB.homeworkRosters.__draft__).toEqual(store.DB.courseRosters[courseId])
    w.unmount()
    expect(Object.prototype.hasOwnProperty.call(store.DB.homeworkRosters, '__draft__')).toBe(false)

    // 再次进入新建态：按当前课程名单重新复制，不泄漏旧名单。
    store.DB.courseRosters[courseId] = ['S01']
    const w2 = mount(S, { global:{ plugins:[router, pinia] } })
    await w2.findAll('select')[2].setValue('override')
    expect(store.DB.homeworkRosters.__draft__).toEqual(['S01'])
    w2.unmount()
    expect(Object.prototype.hasOwnProperty.call(store.DB.homeworkRosters, '__draft__')).toBe(false)
  })
})

// Task 10: 教师台账、统计、名单详情与个人中心
describe('Task 10 teacher ledger, stats, list and profile', () => {
  it('ledger shows 12 people and 45 points with drill-down tabs', async () => {
    const router = (await import('../../src/router/index.js')).default
    const L = (await import('../../src/views/teacher/TLedger.vue')).default
    const w = mount(L, { global: { plugins: [router, createPinia()] } })
    expect(w.text()).toContain('正常提交'); expect(w.text()).toContain('补交'); expect(w.text()).toContain('未交')
    expect(w.text()).toContain('45')
  })

  it('profile rejects wrong current password', () => {
    setActivePinia(createPinia())
    const s = useAppStore()
    s.login('T2026001', 'demo1234') // 教师本人会话（EX-12）
    expect(s.updateProfile({ password: 'newpass2026' }, 'wrong')).toBe(false)
    expect(s.updateProfile({ password: 'newpass2026' }, 'demo1234')).toBe(true)
  })

  it('stats and profile views mount and teacher routes leave the placeholder', async () => {
    const router = (await import('../../src/router/index.js')).default
    for (const name of ['t-ledger', 't-stats', 't-list', 't-profile']) {
      expect(router.resolve('/' + name).matched[0].components.default.name).not.toBe('PagePlaceholder')
    }
    const S = (await import('../../src/views/teacher/TStats.vue')).default
    const Li = (await import('../../src/views/teacher/TList.vue')).default
    const P = (await import('../../src/views/teacher/TProfile.vue')).default
    expect(mount(S, { global: { plugins: [router, createPinia()] } }).text()).toContain('全部作业汇总')
    expect(mount(Li, { global: { plugins: [router, createPinia()] } }).text()).toContain('学号')
    expect(mount(P, { global: { plugins: [router, createPinia()] } }).text()).toContain('当前密码')
  })
})

// Task 11: 学生端四页
describe('Task 11 student homework pages', () => {
  function freshPinia() {
    const pinia = createPinia()
    setActivePinia(pinia)
    return pinia
  }
  function loginStudent(pinia, no = '20230304') {
    const s = useAppStore(pinia)
    expect(s.login(no, no)).toBe(true)
    return s
  }
  // 独立路由实例：避免全局单例路由的守卫依赖 activePinia，而前面用例仍挂载的
  // 组件在路由变化时重新求值 getter 会把 activePinia 切回旧实例。
  async function freshStudentRouter() {
    const { createRouter, createMemoryHistory } = await import('vue-router')
    const Blank = { template: '<div />' }
    return createRouter({
      history: createMemoryHistory(),
      routes: ['s-home', 's-detail', 's-grades', 's-profile'].map((name) => ({
        path: '/' + name, name, component: Blank
      }))
    })
  }

  // brief 精确测试 1：详情上传区整块可点且键盘可达。
  it('detail upload zone is keyboard accessible', async () => {
    const router = (await import('../../src/router/index.js')).default
    const D = (await import('../../src/views/student/SDetail.vue')).default
    const w = mount(D, { global: { plugins: [router, freshPinia()] } })
    expect(w.findAll('input[type=file]').length).toBeGreaterThan(0)
    w.unmount()
  })

  // brief 精确测试 2（加登录前置）：关闭后补交写入 'late' 且保留文件。
  it('late submit flips score and disables delete', async () => {
    const pinia = freshPinia()
    const s = loginStudent(pinia)
    s.submitHomework('HW-03', [{ name: '补交.pdf' }])
    expect(s.DB.submissions['HW-03']['S12'].state).toBe('late')
    expect(s.DB.submissions['HW-03']['S12'].files.length).toBe(1)
    const { canEditSubmit } = await import('../../src/utils/status.js')
    expect(canEditSubmit(s.DB.homeworks.find((h) => h.id === 'HW-03'), 'now')).toBe(false)
  })

  it('home has four filters and cards carry my state and score', async () => {
    const pinia = freshPinia()
    loginStudent(pinia)
    const router = await freshStudentRouter()
    await router.push('/s-home')
    await flushPromises()
    const H = (await import('../../src/views/student/SHome.vue')).default
    const w = mount(H, { global: { plugins: [router, pinia] } })
    expect(w.findAll('select').length).toBe(3)
    expect(w.find('input[data-act="keyword"]').exists()).toBe(true)
    const options = w.findAll('select')[2].findAll('option').map((o) => o.text())
    expect(options).toContain('我未提交')
    expect(options).toContain('未交（已扣分）')
    const card = w.find('[data-hw="HW-03"]')
    expect(card.text()).toContain('未交（已扣分）')
    expect(card.text()).toContain('-10')
    await card.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('s-detail')
    expect(router.currentRoute.value.query.hw).toBe('HW-03')
    w.unmount()
  })

  it('detail drives buttons by state and supports upload then delete-redo', async () => {
    const pinia = freshPinia()
    const s = loginStudent(pinia)
    const router = await freshStudentRouter()
    const D = (await import('../../src/views/student/SDetail.vue')).default
    const UZ = (await import('../../src/components/UploadZone.vue')).default

    await router.push({ name: 's-detail', query: { hw: 'HW-05' } })
    await flushPromises()
    const w1 = mount(D, { global: { plugins: [router, pinia] } })
    expect(w1.text()).toContain('未开始')
    expect(w1.find('[data-act="confirm"]').exists()).toBe(false)
    w1.unmount()

    await router.push({ name: 's-detail', query: { hw: 'HW-04' } })
    await flushPromises()
    const w2 = mount(D, { global: { plugins: [router, pinia] } })
    w2.findComponent(UZ).vm.$emit('files', [{ name: 'a.pdf', size: 1024 }])
    await flushPromises()
    expect(w2.text()).toContain('a.pdf')
    await w2.find('[data-act="confirm"]').trigger('click')
    expect(s.DB.submissions['HW-04']['S12'].state).toBe('on_time')
    expect(s.DB.submissions['HW-04']['S12'].files).toEqual(['a.pdf'])
    const del = w2.find('[data-act="delete"]')
    expect(del.attributes('disabled')).toBeUndefined()
    await del.trigger('click')
    expect(s.DB.submissions['HW-04']['S12']).toBeUndefined()
    w2.unmount()

    await router.push({ name: 's-detail', query: { hw: 'HW-03' } })
    await flushPromises()
    const w3 = mount(D, { global: { plugins: [router, pinia] } })
    expect(w3.text()).toContain('补交')
    expect(w3.find('[data-act="delete"]').attributes('disabled')).toBeDefined()
    expect(w3.find('[data-act="confirm"]').text()).toContain('+5')
    w3.unmount()
  })

  it('detail validates extension, size and count before queuing files', async () => {
    const pinia = freshPinia()
    const s = loginStudent(pinia)
    const router = await freshStudentRouter()
    await router.push({ name: 's-detail', query: { hw: 'HW-04' } })
    await flushPromises()
    const D = (await import('../../src/views/student/SDetail.vue')).default
    const UZ = (await import('../../src/components/UploadZone.vue')).default
    const w = mount(D, { global: { plugins: [router, pinia] } })
    const uz = w.findComponent(UZ)
    uz.vm.$emit('files', [{ name: 'bad.exe', size: 1024 }])
    expect(s.toast).toContain('格式')
    uz.vm.$emit('files', [{ name: 'big.pdf', size: 21 * 1024 * 1024 }])
    expect(s.toast).toContain('20MB')
    uz.vm.$emit('files', [
      { name: 'a.pdf', size: 1 }, { name: 'b.pdf', size: 1 },
      { name: 'c.pdf', size: 1 }, { name: 'd.pdf', size: 1 }
    ])
    await flushPromises()
    expect(s.toast).toContain('3 个')
    expect(w.text()).not.toContain('d.pdf')
    expect(w.text()).toContain('c.pdf')
    w.unmount()
  })

  it('grades sums missing penalty and links missing homework to makeup', async () => {
    const pinia = freshPinia()
    loginStudent(pinia)
    const router = await freshStudentRouter()
    await router.push('/s-grades')
    await flushPromises()
    const G = (await import('../../src/views/student/SGrades.vue')).default
    const w = mount(G, { global: { plugins: [router, pinia] } })
    expect(w.text()).toContain('合计')
    expect(w.text()).toContain('未交（已扣分）')
    expect(w.text()).toContain('-10')
    const links = w.findAll('[data-act="go-makeup"]')
    expect(links.length).toBe(2)
    await links[0].trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('s-detail')
    expect(router.currentRoute.value.query.hw).toBe('HW-01')
    w.unmount()
  })

  it('profile verifies current password, new length and demo-only phone', async () => {
    const pinia = freshPinia()
    const s = loginStudent(pinia)
    const router = await freshStudentRouter()
    await router.push('/s-profile')
    await flushPromises()
    const P = (await import('../../src/views/student/SProfile.vue')).default
    const w = mount(P, { global: { plugins: [router, pinia] } })
    expect(w.text()).toContain('本期仅采集')

    await w.find('[data-act="current-pwd"]').setValue('wrong')
    await w.find('[data-act="new-pwd"]').setValue('newpass2026')
    await w.find('form').trigger('submit')
    expect(s.toast).toContain('当前密码不正确')
    expect(s.DB.studentPasswords.S12.current).toBe('20230304')

    await w.find('[data-act="current-pwd"]').setValue('20230304')
    await w.find('[data-act="new-pwd"]').setValue('123')
    await w.find('form').trigger('submit')
    expect(s.toast).toContain('至少 6 位')
    expect(s.DB.studentPasswords.S12.current).toBe('20230304')

    await w.find('[data-act="new-pwd"]').setValue('newpass2026')
    await w.find('[data-act="phone"]').setValue('13800001111')
    await w.find('form').trigger('submit')
    expect(s.DB.studentPasswords.S12.current).toBe('newpass2026')
    expect(s.DB.studentPhones.S12).toBe('13800001111')
    expect(s.toast).toContain('资料已保存')
    w.unmount()
  })

  it('all 21 named routes leave the placeholder', async () => {
    const router = (await import('../../src/router/index.js')).default
    const routes = router.getRoutes().filter((r) => r.name && !String(r.name).includes('pathMatch'))
    expect(routes.length).toBe(21)
    for (const r of routes) {
      expect(r.components.default.name).not.toBe('PagePlaceholder')
    }
  })
})

// PR review Finding 3：侧栏缺交徽章按角色取数。
describe('PR review: role-aware missing badge', () => {
  async function sidebarFor(roleAccount) {
    localStorage.clear()
    const pinia = createPinia(); setActivePinia(pinia)
    const store = useAppStore(pinia)
    expect(store.login(roleAccount, roleAccount === 'T2026001' ? 'demo1234' : roleAccount)).toBe(true)
    const { createRouter, createMemoryHistory } = await import('vue-router')
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/s-grades', name: 's-grades', component: { template: '<div />' } }]
    })
    await router.push('/s-grades')
    await router.isReady()
    const SideBar = (await import('../../src/components/SideBar.vue')).default
    const w = mount(SideBar, { global: { plugins: [router, pinia] } })
    return { w, store }
  }

  it('student badge counts own missing (2), not whole-class missing (3)', async () => {
    const { w, store } = await sidebarFor('20230304')
    const classMissing = store.ledgerOf(store.DB.focusWorkId).missing
    expect(classMissing).toBe(3)
    const badges = w.findAll('.side-bar__badge').map((b) => b.text())
    expect(badges).toContain('未交 2')
    expect(badges).not.toContain('未交 3')
    w.unmount()
  })

  it('teacher badge keeps the ledger-based class count', async () => {
    const { w, store } = await sidebarFor('T2026001')
    const classMissing = store.ledgerOf(store.DB.focusWorkId).missing
    expect(w.findAll('.side-bar__badge').map((b) => b.text())).toContain(`未交 ${classMissing}`)
    w.unmount()
  })
})
