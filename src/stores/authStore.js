import { defineStore } from 'pinia'
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  headers: {
    Accept: 'application/json',
  },
})

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: Boolean(localStorage.getItem('token')),
    errorMessage: '',
  }),

  actions: {
    async login(credentials) {
      this.errorMessage = ''

      try {
        const response = await api.post('/login', credentials)

        this.user = response.data.user
        this.token = response.data.token
        this.isAuthenticated = true

        localStorage.setItem('token', this.token)
      } catch (error) {
        this.errorMessage = error.response?.data?.message ?? 'Не удалось войти в систему'

        throw error
      }
    },

    async getUser() {
      if (!this.token) {
        return
      }

      try {
        const response = await api.get('/user', {
          headers: {
            Authorization: `Bearer ${this.token}`,
          },
        })

        this.user = response.data
        this.isAuthenticated = true
      } catch (error) {
        this.clearAuth()
        this.errorMessage = error.response?.data?.message ?? 'Сессия недействительна'
      }
    },

    async logout() {
      try {
        if (this.token) {
          await api.post('/logout', null, {
            headers: {
              Authorization: `Bearer ${this.token}`,
            },
          })
        }
      } finally {
        this.clearAuth()
      }
    },

    clearAuth() {
      this.user = null
      this.token = null
      this.isAuthenticated = false
      localStorage.removeItem('token')
    },
  },
})
