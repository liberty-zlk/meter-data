/**
 * 应用入口
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import { registerOpenTiny } from './plugins/opentiny'
import App from './App.vue'
import './style.css'

const app = createApp(App)

// 注册插件
app.use(createPinia())
app.use(router)
registerOpenTiny(app)

app.mount('#app')
