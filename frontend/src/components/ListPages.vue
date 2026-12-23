<script setup>
// The page numbers below a list. They are hidden when one page is enough.
defineProps({
  total: { type: Number, required: true },
  pageSize: { type: Number, required: true },
})
const page = defineModel('page', { type: Number, required: true })
</script>

<template>
  <el-pagination
    v-if="total > pageSize"
    v-model:current-page="page"
    class="list-pages"
    layout="prev, pager, next"
    :page-size="pageSize"
    :total="total"
  />
</template>

<style scoped>
.list-pages {
  margin-top: 1.5rem;
}
</style>
