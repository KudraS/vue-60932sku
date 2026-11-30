<script setup>
defineOptions({ name: 'CategoriesTable' })

import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import { useDataStore } from '../stores/dataStore'

const dataStore = useDataStore()
const { categories, categories_total, loading, errorMessage } = storeToRefs(dataStore)

const perpage = ref(2)
const offset = ref(0)

async function onPageChange(event) {
  offset.value = event.first
  perpage.value = event.rows
  await dataStore.getCategories(event.page, event.rows)
}

onMounted(async () => {
  await Promise.all([dataStore.getCategories(0, perpage.value), dataStore.getCategoriesTotal()])
})
</script>

<template>
  <section>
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
</style>
