// src/router/index.js — 21 页具名路由 + 按角色的访问守卫。
// 路由定义直接取自 SPEC.pages，保证页面 ID / 角色与需求文档逐字一致。
import { h } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { SPEC } from '../data/seed.js'
import { useAppStore } from '../stores/index.js'
import Login from '../views/public/Login.vue'
import RegisterTeacher from '../views/public/RegisterTeacher.vue'
import Guide from '../views/public/Guide.vue'
import ADash from '../views/admin/ADash.vue'
import ARequests from '../views/admin/ARequests.vue'
import ATeachers from '../views/admin/ATeachers.vue'
import APasswords from '../views/admin/APasswords.vue'
import ASms from '../views/admin/ASms.vue'
import TDash from '../views/teacher/TDash.vue'
import TTermCourse from '../views/teacher/TTermCourse.vue'
import TWorks from '../views/teacher/TWorks.vue'
import TSetup from '../views/teacher/TSetup.vue'
import TRoster from '../views/teacher/TRoster.vue'
import TLedger from '../views/teacher/TLedger.vue'
import TStats from '../views/teacher/TStats.vue'
import TList from '../views/teacher/TList.vue'
import TProfile from '../views/teacher/TProfile.vue'
import SHome from '../views/student/SHome.vue'
import SDetail from '../views/student/SDetail.vue'
import SGrades from '../views/student/SGrades.vue'
import SProfile from '../views/student/SProfile.vue'

// 视图页由后续任务逐个落地；此处以统一的占位组件承接路由，
// 后续任务只需把对应记录的 component 换成真实页面即可。
const Placeholder = {
  name: 'PagePlaceholder',
  props: ['title'],
  setup(props) {
    return () => h('main', { class: 'app-main page-placeholder' }, [h('h1', null, props.title || '课堂作业小助手 V3.0')])
  }
}

export const ROLE_HOME = {
  admin: '/a-dash',
  teacher: '/t-dash',
  student: '/s-home',
  public: '/login'
}

// 公共页已落地真实视图；其余页面待后续任务逐个替换。
const publicViews = {
  login: Login,
  'register-teacher': RegisterTeacher,
  guide: Guide
}

// Task 7：管理员五页接入真实视图；Task 8：教师工作台与学期课程接入真实视图，
// Task 9：作业管理 / 设置 / 名单接入真实视图；Task 10：台账 / 统计 / 名单详情 / 个人中心接入真实视图。
// Task 11：学生四页接入真实视图。至此 21 个具名路由全部映射真实页面，Placeholder 仅作兜底。
const adminViews = {
  'a-dash': ADash,
  'a-requests': ARequests,
  'a-teachers': ATeachers,
  'a-passwords': APasswords,
  'a-sms': ASms
}
const teacherViews = {
  't-dash': TDash,
  't-termcourse': TTermCourse,
  't-works': TWorks,
  't-setup': TSetup,
  't-roster': TRoster,
  't-ledger': TLedger,
  't-stats': TStats,
  't-list': TList,
  't-profile': TProfile
}
const studentViews = {
  's-home': SHome,
  's-detail': SDetail,
  's-grades': SGrades,
  's-profile': SProfile
}
const realViews = { ...publicViews, ...adminViews, ...teacherViews, ...studentViews }

const pageRoutes = SPEC.pages.map((page) => ({
  path: `/${page.id}`,
  name: page.id,
  component: realViews[page.id] || Placeholder,
  props: realViews[page.id] ? undefined : { title: page.title },
  meta: { roles: [page.role], title: page.title, nav: page.nav }
}))

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...pageRoutes,
    // 未命名兜底：初始 "/" 与未知路径统一回到登录页，避免无匹配告警。
    { path: '/:pathMatch(.*)*', redirect: '/login' }
  ]
})

router.beforeEach((to) => {
  const roles = to.meta.roles || []
  // 公共页（登录 / 注册 / 导览）始终可达。
  if (roles.includes('public')) return true

  let store
  try {
    store = useAppStore()
  } catch {
    // 尚未安装 Pinia（例如仅挂载路由的测试）：按未登录处理。
    return '/login'
  }
  const role = store?.S?.role
  if (!role) return '/login'
  if (roles.includes(role)) return true
  return ROLE_HOME[role] || '/login'
})

export default router
