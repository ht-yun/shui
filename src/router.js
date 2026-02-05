import { createRouter, createWebHashHistory } from 'vue-router'
import Index from './pages/index/index.vue'
import Setting from './pages/setting/setting.vue'
import Record from './pages/record/record.vue'

const routes = [
  {
    path: '/',
    redirect: '/index'
  },
  {
    path: '/index',
    name: 'Index',
    component: Index
  },
  {
    path: '/setting',
    name: 'Setting',
    component: Setting
  },
  {
    path: '/record',
    name: 'Record',
    component: Record
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router