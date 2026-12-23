<script setup>
// The saved items with their current price and status.
import { onMounted, ref } from 'vue'
import ItemGrid from '@/modules/items/components/ItemGrid.vue'
import StateBlock from '@/components/StateBlock.vue'
import { useFavoritesStore } from '@/stores/favorites'

const favorites = useFavoritesStore()
const isLoading = ref(true)
const error = ref('')

// Prices can change, so the page always asks the server again
async function load() {
  isLoading.value = true
  error.value = ''
  try {
    await favorites.load()
  } catch (failure) {
    error.value = failure.message
  } finally {
    isLoading.value = false
  }
}
onMounted(load)
</script>

<template>
  <div class="page favorites">
    <div>
      <h1>Favourites</h1>
      <p class="muted">You get a message when one of these items becomes cheaper.</p>
    </div>

    <StateBlock
      :loading="isLoading"
      :error="error"
      :empty="favorites.items.length === 0"
      empty-title="No favourites yet"
      empty-text="Press the heart on an item to find it here again."
      @retry="load"
    >
      <template #loading><ItemGrid :loading-count="4" /></template>
      <template #empty-action><RouterLink to="/items">Browse all items</RouterLink></template>
      <ItemGrid :items="favorites.items" />
    </StateBlock>
  </div>
</template>

<style scoped>
.favorites {
  display: grid;
  gap: 2rem;
}
</style>
