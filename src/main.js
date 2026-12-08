import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useAppStore } from './stores/index.js'
import './styles/tokens.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
useAppStore(pinia).initPersistence()
app.use(router)
app.mount('#app')
