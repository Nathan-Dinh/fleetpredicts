import { createApp } from 'vue'
import { createPinia } from 'pinia'

import './assets/main.css'
import './assets/vuetify-overrides.css'
import './assets/mobile.css'
import './assets/scrollbar.css'

import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import auth0 from './plugins/auth0'
import { initAuth } from '@/composables/api/auth0/useAuthInit'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(auth0)
app.use(vuetify)
app.use(router)

initAuth(auth0)

app.mount('#app')
