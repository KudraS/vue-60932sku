import { defineStore } from 'pinia'
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  headers: {
    Accept: 'application/json',
  },
})

export const useDataStore = defineStore('data', {
  state: () => ({
    categories: [],
    categories_total: 0,
    ingredients: [],
    ingredients_total: 0,
    loading: false,
    errorMessage: '',
  }),

  actions: {
    async getCategories(page = 0, perpage = 5) {
      await this.loadCollection('categories', '/categories', page, perpage)
    },

    async getCategoriesTotal() {
      await this.loadTotal('categories_total', '/categories_total')
    },

    async getIngredients(page = 0, perpage = 5) {
      await this.loadCollection('ingredients', '/ingredients', page, perpage)
    },

    async getIngredientsTotal() {
      await this.loadTotal('ingredients_total', '/ingredients_total')
    },

    async loadCollection(stateKey, url, page, perpage) {
      this.loading = true
      this.errorMessage = ''

      try {
        const response = await api.get(url, {
          params: { page, perpage },
        })
        this[stateKey] = response.data
      } catch (error) {
        this.errorMessage = error.response?.data?.message ?? 'Не удалось получить данные'
      } finally {
        this.loading = false
      }
    },

    async loadTotal(stateKey, url) {
      try {
        const response = await api.get(url)
        this[stateKey] = response.data
      } catch (error) {
        this.errorMessage =
          error.response?.data?.message ?? 'Не удалось получить количество записей'
      }
    },
  },
})
