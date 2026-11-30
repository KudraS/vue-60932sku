<script setup>
defineOptions({ name: 'CategoriesTable' })

import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import ConfirmPopup from 'primevue/confirmpopup'
import InputText from 'primevue/inputtext'
import Toast from 'primevue/toast'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { useDataStore } from '../stores/dataStore'

const dataStore = useDataStore()
const confirm = useConfirm()
const toast = useToast()
const { categories, categories_total, loading, errorMessage } = storeToRefs(dataStore)

const perpage = ref(2)
const offset = ref(0)
const currentPage = ref(0)
const search = ref('')

async function loadCategories() {
  await Promise.all([
    dataStore.getCategories(currentPage.value, perpage.value, search.value),
    dataStore.getCategoriesTotal(search.value),
  ])
}

async function onPageChange(event) {
  offset.value = event.first
  perpage.value = event.rows
  currentPage.value = event.page
  await dataStore.getCategories(event.page, event.rows, search.value)
}

async function applySearch() {
  offset.value = 0
  currentPage.value = 0
  await loadCategories()
}

async function resetSearch() {
  search.value = ''
  await applySearch()
}

function confirmDelete(event, category) {
  confirm.require({
    target: event.currentTarget,
    message: `Удалить категорию «${category.name}»?`,
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Удалить',
    rejectLabel: 'Отмена',
    acceptClass: 'p-button-danger',
    accept: () => deleteCategory(category.id),
  })
}

async function deleteCategory(id) {
  const result = await dataStore.deleteCategory(id)

  toast.add({
    severity: result.ok ? 'success' : 'error',
    summary: result.ok ? 'Готово' : 'Ошибка удаления',
    detail: result.ok ? result.data.message : result.message,
    life: 5000,
  })

  if (result.ok) {
    await loadCategories()
  }
}

onMounted(loadCategories)
</script>

<template>
  <section>
    <Toast />
    <ConfirmPopup />
    <h1>Категории блюд</h1>
    <p class="description">Данные загружаются из таблицы categories.</p>

    <router-link to="/createCategory" class="create-link">
      <Button label="Добавить категорию" icon="pi pi-plus" />
    </router-link>

    <p v-if="errorMessage" class="table-error">{{ errorMessage }}</p>

    <DataTable
      :value="categories"
      lazy
      :loading="loading"
      paginator
      :rows="perpage"
      :rows-per-page-options="[2, 5, 10]"
      :total-records="categories_total"
      :first="offset"
      striped-rows
      show-gridlines
      @page="onPageChange"
    >
      <template #header>
        <form class="search-form" @submit.prevent="applySearch">
          <InputText v-model="search" placeholder="Поиск по названию" />
          <Button type="submit" label="Найти" icon="pi pi-search" />
          <Button
            v-if="search"
            type="button"
            label="Сбросить"
            severity="secondary"
            outlined
            @click="resetSearch"
          />
        </form>
      </template>
      <template #empty>Категории не найдены.</template>
      <Column field="id" header="ID" />
      <Column field="name" header="Название категории" />
      <Column header="Изображение">
        <template #body="{ data }">
          <img
            v-if="data.picture_url"
            :src="data.picture_url"
            :alt="data.name"
            class="category-picture"
          />
          <span v-else class="no-picture">Нет изображения</span>
        </template>
      </Column>
      <Column header="Действия">
        <template #body="{ data }">
          <div class="row-actions">
            <router-link :to="`/createCategory/${data.id}`">
              <Button icon="pi pi-pencil" label="Изменить" size="small" outlined />
            </router-link>
            <Button
              icon="pi pi-trash"
              label="Удалить"
              severity="danger"
              size="small"
              outlined
              @click="confirmDelete($event, data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
  </section>
</template>

<style scoped>
.description {
  margin-bottom: 20px;
}

.table-error {
  color: #dc2626;
}

.create-link {
  display: inline-block;
  margin-bottom: 18px;
  text-decoration: none;
}

.category-picture {
  width: 90px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
}

.no-picture {
  color: #94a3b8;
}

.search-form,
.row-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.row-actions a {
  text-decoration: none;
}
</style>
