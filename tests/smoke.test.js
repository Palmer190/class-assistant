// tests/smoke.test.js
import { describe, it, expect } from 'vitest'
describe('scaffold', () => {
  it('mounts App with global data-disclaimer', async () => {
    const { mount } = await import('@vue/test-utils')
    const { createPinia } = await import('pinia')
    const App = (await import('../src/App.vue')).default
    // App root 挂载全局 Toast，Toast 需要 Pinia。
    const w = mount(App, { global: { stubs: ['router-view'], plugins: [createPinia()] } })
    expect(w.text()).toContain('虚构')
  })
})
