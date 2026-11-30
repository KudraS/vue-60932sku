import { createRouter, createWebHistory } from 'vue-router'

import Home from './components/Home.vue'
import Categories from './components/Categories.vue'
import Dishes from './components/Dishes.vue'
import Ingredients from './components/Ingredients.vue'
import CreateCategory from './components/CreateCategory.vue'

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
    path: '/createCategory/:id?',
    component: CreateCategory,
  },
  {
    path: '/dishes',
    component: Dishes,
  },
  {
    path: '/ingredients',
    component: Ingredients,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
