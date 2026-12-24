<script setup>
// The price guide on the item page. Sold items do not need it.
import PriceGuide from './PriceGuide.vue'

defineProps({ item: { type: Object, required: true } })
</script>

<template>
  <PriceGuide v-if="item.status === 'ON_SALE'" :category-id="item.category.id" :price="item.price" />
</template>
