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
    async getCategories(page = 0, perpage = 5, search = '') {
      await this.loadCollection('categories', '/categories', page, perpage, search)
    },

    async getCategoriesTotal(search = '') {
      await this.loadTotal('categories_total', '/categories_total', search)
    },

    async getCategory(id) {
      try {
        const response = await api.get(`/categories/${id}`)
        return { ok: true, status: response.status, data: response.data }
      } catch (error) {
        return this.requestError(error, 'Не удалось получить категорию')
      }
    },

    async createCategory(formData) {
      this.loading = true
      this.errorMessage = ''

      try {
        const response = await api.post('/categories', formData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        })

        return { ok: true, status: response.status, data: response.data }
      } catch (error) {
        return this.requestError(error, 'Не удалось добавить категорию')
      } finally {
        this.loading = false
      }
    },

    async updateCategory(id, formData) {
      this.loading = true
      this.errorMessage = ''

      try {
        const response = await api.post(`/categories/${id}`, formData, {
          headers: this.authHeaders(),
        })
        return { ok: true, status: response.status, data: response.data }
      } catch (error) {
        return this.requestError(error, 'Не удалось обновить категорию')
      } finally {
        this.loading = false
      }
    },

    async deleteCategory(id) {
      this.loading = true
      this.errorMessage = ''

      try {
        const response = await api.delete(`/categories/${id}`, {
          headers: this.authHeaders(),
        })
        return { ok: true, status: response.status, data: response.data }
      } catch (error) {
        return this.requestError(error, 'Не удалось удалить категорию')
      } finally {
        this.loading = false
      }
    },

    async getIngredients(page = 0, perpage = 5) {
      await this.loadCollection('ingredients', '/ingredients', page, perpage)
    },

    async getIngredientsTotal() {
      await this.loadTotal('ingredients_total', '/ingredients_total')
    },

    async loadCollection(stateKey, url, page, perpage, search = '') {
      this.loading = true
      this.errorMessage = ''

      try {
        const response = await api.get(url, {
          params: { page, perpage, search },
        })
        this[stateKey] = response.data
      } catch (error) {
        this.errorMessage = error.response?.data?.message ?? 'Не удалось получить данные'
      } finally {
        this.loading = false
      }
    },

    async loadTotal(stateKey, url, search = '') {
      try {
        const response = await api.get(url, { params: { search } })
        this[stateKey] = response.data
      } catch (error) {
        this.errorMessage =
          error.response?.data?.message ?? 'Не удалось получить количество записей'
      }
    },

    authHeaders() {
      return {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      }
    },

    requestError(error, fallbackMessage) {
      const message = error.response?.data?.message ?? fallbackMessage
      this.errorMessage = message

      return {
        ok: false,
        status: error.response?.status ?? 0,
        message,
        errors: error.response?.data?.errors ?? {},
      }
    },
  },
})
