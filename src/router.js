import { createRouter, createWebHistory } from 'vue-router'

import Home from './components/Home.vue'
import Categories from './components/Categories.vue'
import Dishes from './components/Dishes.vue'

const routes = [
  {
    path: '/',
    component: Home,
  },
  {
    path: '/categories',
    component: Categories,
  },
  {
    path: '/dishes',
    component: Dishes,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
