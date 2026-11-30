<script setup>
defineOptions({ name: 'CategoriesTable' })

import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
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
</style>
