<script setup>
import { onMounted, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import Menubar from 'primevue/menubar'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import { useAuthStore } from './stores/authStore'

const authStore = useAuthStore()
const { user, isAuthenticated, errorMessage } = storeToRefs(authStore)

const form = reactive({
  email: '',
  password: '',
})

const items = ref([
  { label: 'Главная', route: '/' },
  { label: 'Категории', route: '/categories' },
  { label: 'Добавить категорию', route: '/createCategory' },
  { label: 'Блюда', route: '/dishes' },
  { label: 'Ингредиенты', route: '/ingredients' },
])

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
    <header class="header">
      <h1 class="site-title">Кулинарный справочник</h1>

      <Menubar :model="items" class="app-menu">
        <template #item="{ item, props }">
          <router-link
            v-if="item.route"
            v-slot="{ href, navigate, isActive }"
            :to="item.route"
            custom
          >
            <a
              v-bind="props.action"
              :href="href"
              :class="{ 'route-active': isActive }"
              @click="navigate"
            >
              <span>{{ item.label }}</span>
            </a>
          </router-link>
        </template>

        <template #end>
          <form v-if="!isAuthenticated" class="auth-form" @submit.prevent="login">
            <InputText
              v-model="form.email"
              type="email"
              size="small"
              placeholder="Электронная почта"
              aria-label="Электронная почта"
              required
            />
            <Password
              v-model="form.password"
              size="small"
              placeholder="Пароль"
              aria-label="Пароль"
              :feedback="false"
              toggle-mask
              required
            />
            <Button type="submit" label="Войти" size="small" />
          </form>

          <div v-else class="user-panel">
            <span>{{ user?.name || user?.email }}</span>
            <Button type="button" label="Выйти" severity="danger" size="small" @click="logout" />
          </div>
        </template>
      </Menubar>

      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    </header>

    <section class="content">
      <router-view />
    </section>
  </main>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  align-items: center;
  gap: 24px;
  padding: 24px;
  background: linear-gradient(135deg, #eef2ff, #f8fafc);
  font-family: Arial, sans-serif;
}

.header {
  width: 100%;
  max-width: 1000px;
  padding: 24px;
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 8px 25px rgb(15 23 42 / 8%);
}

.site-title {
  margin: 0 0 20px;
  color: #172554;
  text-align: center;
}

.app-menu {
  border-color: #dbeafe;
  border-radius: 12px;
  background: #f8fafc;
}

.route-active {
  color: #4338ca !important;
  background: #eef2ff !important;
}

.auth-form,
.user-panel {
  display: flex;
  align-items: center;
  gap: 8px;
}

.auth-form :deep(.p-inputtext) {
  width: 165px;
}

.auth-form :deep(.p-password-input) {
  width: 135px;
}

.user-panel span {
  max-width: 180px;
  overflow: hidden;
  color: #334155;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.content {
  width: 100%;
  max-width: 1000px;
  padding: 32px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 8px 25px rgb(15 23 42 / 8%);
  color: #334155;
}

.content :deep(h1) {
  margin: 0 0 16px;
  color: #172554;
}

.content :deep(p) {
  color: #64748b;
  line-height: 1.6;
}

.error {
  margin: 12px 0 0;
  color: #dc2626;
  font-size: 14px;
  text-align: right;
}

@media (max-width: 900px) {
  .auth-form {
    flex-wrap: wrap;
    padding-top: 12px;
  }

  .auth-form :deep(.p-inputtext),
  .auth-form :deep(.p-password),
  .auth-form :deep(.p-password-input) {
    width: 100%;
  }
}

@media (max-width: 600px) {
  .page {
    padding: 12px;
  }

  .header,
  .content {
    padding: 18px;
  }
}
</style>
