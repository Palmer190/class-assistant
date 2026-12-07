// tests/smoke.test.js
import { describe, it, expect } from 'vitest'
describe('scaffold', () => {
  it('mounts App with global data-disclaimer', async () => {
    const { mount } = await import('@vue/test-utils')
    const App = (await import('../src/App.vue')).default
    const w = mount(App, { global: { stubs: ['router-view'] } })
    expect(w.text()).toContain('虚构')
  })
})
