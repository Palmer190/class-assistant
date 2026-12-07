<template>
  <main class="student-layout">
    <SideBar />
    <section class="student-main">
      <PageHead
        kicker="STUDENT / 个人中心"
        title="学生个人中心"
        desc="先填写当前密码校验身份，再修改密码（至少 6 位）或补充手机号（本期仅采集）"
      >
        <template #actions>
          <button type="button" class="icon-btn" data-act="profile-logout" @click="logout">退出登录</button>
        </template>
      </PageHead>

      <div class="profile-grid">
        <section class="card panel">
          <div class="card-head"><h2>账号信息</h2><span class="muted">只读</span></div>
          <dl class="info-list">
            <div><dt>姓名</dt><dd>{{ me.name || '—' }}</dd></div>
            <div><dt>学号</dt><dd class="mono">{{ me.no || '—' }}</dd></div>
            <div><dt>班级</dt><dd>{{ me.cls || '—' }}</dd></div>
            <div><dt>手机号</dt><dd class="mono">{{ maskPhone(me.phone) }}</dd></div>
          </dl>
        </section>

        <section class="card panel">
          <div class="card-head"><h2>修改资料</h2><span class="muted">当前密码必校验</span></div>
          <form class="form" @submit.prevent="save">
            <label class="field">
              <span>当前密码</span>
              <input v-model="currentPwd" class="input" type="password" autocomplete="current-password" data-act="current-pwd" />
            </label>
            <label class="field">
              <span>新密码（留空表示不改）</span>
              <input v-model="newPwd" class="input" type="password" autocomplete="new-password" data-act="new-pwd" />
              <small class="hint">至少 6 位；留空则仅补充手机号</small>
            </label>
            <label class="field">
              <span>手机号（本期仅采集）</span>
              <input v-model="phone" class="input mono" type="text" inputmode="numeric" data-act="phone" />
              <small class="hint">本期仅采集，用于接收通知；11 位数字，留空表示不改</small>
            </label>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary" data-act="profile-save">保存资料</button>
              <small class="hint">校验失败不会写入任何修改</small>
            </div>
          </form>
        </section>
      </div>
      <Toast />
    </section>
  </main>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../stores/index.js'
import { maskPhone, validPhone } from '../../utils/ids.js'
import SideBar from '../../components/SideBar.vue'
import PageHead from '../../components/PageHead.vue'
import Toast from '../../components/Toast.vue'

const store = useAppStore()
const router = useRouter()
const me = computed(() => store.S || {})

const currentPwd = ref('')
const newPwd = ref('')
const phone = ref('')
watch(
  () => me.value.phone,
  (p) => {
    if (p) phone.value = p
  },
  { immediate: true }
)

function save() {
  if (me.value.role !== 'student') {
    store.toast = '请先以学生账号登录'
    return
  }
  const patch = {}
  if (newPwd.value) {
    if (String(newPwd.value).length < 6) {
      store.toast = '新密码至少 6 位'
      return
    }
    patch.password = newPwd.value
  }
  if (phone.value && phone.value !== me.value.phone) {
    if (!validPhone(phone.value)) {
      store.toast = '手机号需为 11 位数字'
      return
    }
    patch.phone = phone.value
  }
  if (!Object.keys(patch).length) {
    store.toast = '请填写新密码或手机号'
    return
  }
  if (store.updateProfile(patch, currentPwd.value)) {
    currentPwd.value = ''
    newPwd.value = ''
  }
}

function logout() {
  store.logout()
  if (router) router.push('/login')
}
</script>

<style scoped>
.student-layout { display: flex; align-items: stretch; }
.student-main { flex: 1; min-width: 0; padding: 28px 32px 48px; }
.icon-btn {
  padding: 8px 10px; border: 1px solid var(--ink); background: var(--surface);
  color: var(--ink); font: inherit; font-size: 12px; cursor: pointer;
}
.icon-btn:hover { background: var(--ink); color: var(--sidebarText); }
.profile-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; margin-top: 20px; align-items: start; }
.card { border: 1px solid var(--line); background: var(--surface); }
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
.card-head h2 { margin: 0; font-family: "Songti SC", serif; font-size: 17px; }
.info-list { margin: 0; padding: 8px 18px; }
.info-list div { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px dashed var(--line); }
.info-list div:last-child { border-bottom: 0; }
.info-list dt { color: var(--muted); font-size: 13px; }
.info-list dd { margin: 0; font-size: 14px; text-align: right; }
.form { display: flex; flex-direction: column; gap: 16px; padding: 18px; }
.field { display: flex; flex-direction: column; gap: 6px; font-size: 12px; font-weight: 600; }
.field > span { color: var(--inkSoft); }
.input { width: 100%; padding: 9px 10px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; }
.hint { color: var(--muted); font-size: 11px; font-weight: 400; line-height: 1.5; }
.form-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
.btn { padding: 9px 14px; border: 1px solid var(--ink); background: var(--surface); color: var(--ink); font: inherit; font-size: 13px; cursor: pointer; }
.btn-primary { background: var(--ink); color: var(--sidebarText); }
.mono { font-family: "DM Mono", "JetBrains Mono", monospace; }
.muted { color: var(--muted); }
@media (max-width: 900px) { .profile-grid { grid-template-columns: minmax(0, 1fr); } }
</style>
