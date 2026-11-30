<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Toast from 'primevue/toast'
import { useDataStore } from '../stores/dataStore'

defineOptions({ name: 'CreateCategory' })

const dataStore = useDataStore()
const router = useRouter()
const route = useRoute()
const toast = useToast()
const name = ref('')
const picture = ref(null)
const fileInput = ref(null)
const currentPictureUrl = ref('')

const categoryId = computed(() => route.params.id)
const isEdit = computed(() => Boolean(categoryId.value))

watch(
  categoryId,
  async (id) => {
    name.value = ''
    picture.value = null
    currentPictureUrl.value = ''
    if (fileInput.value) fileInput.value.value = ''

    if (!id) return

    const result = await dataStore.getCategory(id)
    if (result.ok) {
      name.value = result.data.name
      currentPictureUrl.value = result.data.picture_url ?? ''
      return
    }

    toast.add({ severity: 'error', summary: 'Ошибка', detail: result.message, life: 5000 })
  },
  { immediate: true },
)

function selectPicture(event) {
  picture.value = event.target.files?.[0] ?? null
}

async function submit() {
  const formData = new FormData()
  formData.append('name', name.value)
  if (picture.value) {
    formData.append('picture', picture.value)
  }

  const result = isEdit.value
    ? await dataStore.updateCategory(categoryId.value, formData)
    : await dataStore.createCategory(formData)

  if (result.ok) {
    toast.add({
      severity: 'success',
      summary: 'Готово',
      detail: result.data.message,
      life: 3000,
    })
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
    <h1>{{ isEdit ? 'Редактирование категории' : 'Добавление категории' }}</h1>
    <p>
      {{
        isEdit
          ? 'Измените название или выберите новое изображение.'
          : 'Заполните название и выберите изображение в формате JPG, PNG или WebP.'
      }}
    </p>

    <form class="category-form" @submit.prevent="submit">
      <label for="category-name">Название категории</label>
      <InputText id="category-name" v-model="name" placeholder="Например, Напитки" />

      <label for="category-picture">Изображение</label>
      <img
        v-if="isEdit && currentPictureUrl"
        :src="currentPictureUrl"
        :alt="name"
        class="current-picture"
      />
      <input
        id="category-picture"
        ref="fileInput"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        :required="!isEdit"
        @change="selectPicture"
      />

      <div class="actions">
        <Button
          type="submit"
          :label="isEdit ? 'Сохранить' : 'Добавить'"
          icon="pi pi-check"
          :loading="dataStore.loading"
        />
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

.current-picture {
  width: 180px;
  height: 120px;
  border-radius: 10px;
  object-fit: cover;
}
</style>
