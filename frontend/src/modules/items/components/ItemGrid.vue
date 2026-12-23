<script setup>
import ItemCard from './ItemCard.vue'

defineProps({
  items: { type: Array, default: () => [] },
  // Grey placeholders while the items are loading
  loadingCount: { type: Number, default: 0 },
})
</script>

<template>
  <div v-if="loadingCount" class="grid">
    <el-skeleton v-for="number in loadingCount" :key="number" animated>
      <template #template>
        <el-skeleton-item variant="image" class="grid__picture" />
        <el-skeleton-item variant="h3" />
        <el-skeleton-item variant="text" />
      </template>
    </el-skeleton>
  </div>
  <!-- After a new sorting or filter, every card moves from its old place to its new place -->
  <TransitionGroup v-else tag="div" name="shelf" class="grid">
    <ItemCard v-for="item in items" :key="item.id" :item="item" />
  </TransitionGroup>
</template>

<style scoped>
.grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 238px), 1fr));
  gap: 2.75rem 1.75rem;
}

.grid__picture {
  height: auto;
  margin-bottom: 0.9rem;
  aspect-ratio: 1;
}

.shelf-move,
.shelf-enter-active {
  transition:
    transform 520ms var(--settle),
    opacity 300ms;
}

.shelf-enter-from {
  opacity: 0;
  transform: scale(0.9);
}

/* A card that leaves makes room at once */
.shelf-leave-active {
  display: none;
}

@media (max-width: 520px) {
  .grid {
    grid-template-columns: 1fr 1fr;
    gap: 1.9rem 1.1rem;
  }
}
</style>
