<script setup>
import { onMounted, reactive } from 'vue'
import { storeToRefs } from 'pinia'
import { useAuthStore } from './stores/authStore'

const authStore = useAuthStore()
const { user, isAuthenticated, errorMessage } = storeToRefs(authStore)

const form = reactive({
  email: '',
  password: '',
})

async function login() {
  try {
    await authStore.login(form)
  } catch {
    // Сообщение об ошибке выводится из хранилища Pinia
  }
}

async function logout() {
  await authStore.logout()
  form.email = ''
  form.password = ''
}

onMounted(() => {
  authStore.getUser()
})
</script>

<template>
  <main class="page">
    <section class="card">
      <template v-if="!isAuthenticated">
        <h1>Авторизация</h1>
        <p class="subtitle">Введите данные пользователя</p>

        <form class="login-form" @submit.prevent="login">
          <label for="email">Электронная почта</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="admin@example.com"
            required
          />

          <label for="password">Пароль</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            placeholder="Введите пароль"
            required
          />

          <p v-if="errorMessage" class="error">
            {{ errorMessage }}
          </p>

          <button type="submit">Войти</button>
        </form>
      </template>

      <template v-else>
        <h1>Вы успешно вошли</h1>
        <p class="welcome">
          Добро пожаловать, <strong>{{ user?.name }}</strong
          >!
        </p>
        <p>{{ user?.email }}</p>

        <button class="logout-button" type="button" @click="logout">Выйти</button>
      </template>
    </section>
  </main>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.page {
  display: flex;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: linear-gradient(135deg, #eef2ff, #f8fafc);
  font-family: Arial, sans-serif;
}

.card {
  width: 100%;
  max-width: 430px;
  padding: 36px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 18px 45px rgb(15 23 42 / 12%);
}

h1 {
  margin: 0 0 8px;
  color: #172554;
  text-align: center;
}

.subtitle,
.welcome,
.card > p {
  color: #64748b;
  text-align: center;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 26px;
}

label {
  margin-top: 8px;
  color: #334155;
  font-weight: 600;
}

input {
  width: 100%;
  padding: 13px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 9px;
  font-size: 16px;
  outline: none;
}

input:focus {
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgb(79 70 229 / 14%);
}

button {
  margin-top: 16px;
  padding: 13px;
  border: 0;
  border-radius: 9px;
  background: #4f46e5;
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
}

button:hover {
  background: #4338ca;
}

.logout-button {
  display: block;
  width: 100%;
  margin-top: 24px;
  background: #dc2626;
}

.logout-button:hover {
  background: #b91c1c;
}

.error {
  margin: 8px 0 0;
  color: #dc2626;
  font-size: 14px;
  text-align: center;
}
</style>
