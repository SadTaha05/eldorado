<script setup>
import ItemCard from './ItemCard.vue'

defineProps({
  items: { type: Array, default: () => [] },
  // Grey placeholders while the items are loading
  loadingCount: { type: Number, default: 0 },
})
</script>

<template>
  <div class="grid">
    <el-skeleton v-for="number in loadingCount" :key="`loading-${number}`" animated>
      <template #template>
        <el-skeleton-item variant="image" class="grid__picture" />
        <el-skeleton-item variant="h3" />
        <el-skeleton-item variant="text" />
      </template>
    </el-skeleton>
    <ItemCard v-for="item in items" :key="item.id" :item="item" />
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 232px), 1fr));
  gap: 2.5rem 1.75rem;
}

.grid__picture {
  height: auto;
  margin-bottom: 0.9rem;
  aspect-ratio: 1;
}

@media (max-width: 520px) {
  .grid {
    grid-template-columns: 1fr 1fr;
    gap: 1.75rem 1.1rem;
  }
}
</style>
