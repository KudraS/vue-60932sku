<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Toast from 'primevue/toast'
import { useDataStore } from '../stores/dataStore'

defineOptions({ name: 'CreateCategory' })

const dataStore = useDataStore()
const router = useRouter()
const toast = useToast()
const name = ref('')
const picture = ref(null)
const fileInput = ref(null)

function selectPicture(event) {
  picture.value = event.target.files?.[0] ?? null
}

async function submit() {
  const formData = new FormData()
  formData.append('name', name.value)
  if (picture.value) {
    formData.append('picture', picture.value)
  }

  const result = await dataStore.createCategory(formData)

  if (result.ok) {
    toast.add({
      severity: 'success',
      summary: 'Готово',
      detail: result.data.message,
      life: 3000,
    })
    name.value = ''
    picture.value = null
    if (fileInput.value) fileInput.value.value = ''
    setTimeout(() => router.push('/categories'), 800)
    return
  }

  const validationMessage = Object.values(result.errors).flat().join(' ')
  toast.add({
    severity: 'error',
    summary: result.status === 422 ? 'Проверьте данные' : 'Ошибка',
    detail: validationMessage || result.message,
    life: 5000,
  })
}
</script>

<template>
  <section>
    <Toast />
    <h1>Добавление категории</h1>
    <p>Заполните название и выберите изображение в формате JPG, PNG или WebP.</p>

    <form class="category-form" @submit.prevent="submit">
      <label for="category-name">Название категории</label>
      <InputText id="category-name" v-model="name" placeholder="Например, Напитки" />

      <label for="category-picture">Изображение</label>
      <input
        id="category-picture"
        ref="fileInput"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        @change="selectPicture"
      />

      <div class="actions">
        <Button type="submit" label="Добавить" icon="pi pi-check" :loading="dataStore.loading" />
        <Button
          type="button"
          label="Отмена"
          severity="secondary"
          outlined
          @click="router.push('/categories')"
        />
      </div>
    </form>
  </section>
</template>

<style scoped>
.category-form {
  display: grid;
  max-width: 520px;
  gap: 10px;
  margin-top: 24px;
}

.category-form label {
  margin-top: 8px;
  color: #334155;
  font-weight: 600;
}

.category-form input[type='file'] {
  padding: 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
}

.actions {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}
</style>
