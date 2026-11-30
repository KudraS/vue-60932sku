<script setup>
defineOptions({ name: 'IngredientsTable' })

import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { useDataStore } from '../stores/dataStore'

const dataStore = useDataStore()
const { ingredients, ingredients_total, loading, errorMessage } = storeToRefs(dataStore)

const perpage = ref(5)
const offset = ref(0)

async function onPageChange(event) {
  offset.value = event.first
  perpage.value = event.rows
  await dataStore.getIngredients(event.page, event.rows)
}

onMounted(async () => {
  await Promise.all([dataStore.getIngredients(0, perpage.value), dataStore.getIngredientsTotal()])
})
</script>

<template>
  <section>
    <h1>Ингредиенты</h1>
    <p class="description">Данные загружаются из таблицы ingredients.</p>

    <p v-if="errorMessage" class="table-error">{{ errorMessage }}</p>

    <DataTable
      :value="ingredients"
      lazy
      :loading="loading"
      paginator
      :rows="perpage"
      :rows-per-page-options="[2, 5, 10]"
      :total-records="ingredients_total"
      :first="offset"
      striped-rows
      show-gridlines
      @page="onPageChange"
    >
      <template #empty>Ингредиенты не найдены.</template>
      <Column field="id" header="ID" />
      <Column field="name" header="Название ингредиента" />
      <Column field="unit" header="Единица измерения" />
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
