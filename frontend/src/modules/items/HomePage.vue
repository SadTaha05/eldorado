<script setup>
import { computed, onMounted, ref } from 'vue'
import HeroMap from './components/HeroMap.vue'
import ItemGrid from './components/ItemGrid.vue'
import StateBlock from '@/components/StateBlock.vue'
import { http } from '@/api/http'

const newest = ref([])
const leaving = ref([])
const categories = ref([])
const isLoading = ref(true)
const error = ref('')

const HERO_ITEMS = 4
const newItems = computed(() => newest.value.slice(HERO_ITEMS))

async function load() {
  error.value = ''
  isLoading.value = true
  try {
    // Three requests at the same time are faster than one after the other
    const [newestResult, leavingResult, categoryList] = await Promise.all([
      http.get('/items', { params: { pageSize: 12 } }),
      http.get('/items', { params: { leavingSoon: true, pageSize: 4 } }),
      http.get('/categories'),
    ])
    newest.value = newestResult.items
    leaving.value = leavingResult.items
    categories.value = categoryList
  } catch (failure) {
    error.value = failure.message
  } finally {
    isLoading.value = false
  }
}

onMounted(load)
</script>

<template>
  <HeroMap :items="newest" />

  <div class="page home">
    <StateBlock
      :loading="isLoading"
      :error="error"
      :empty="newest.length === 0"
      empty-title="No items yet"
      empty-text="Be the first to sell something."
      @retry="load"
    >
      <template #loading><ItemGrid :loading-count="8" /></template>

      <nav aria-label="Categories">
        <ul class="categories">
          <li v-for="category in categories" :key="category.id">
            <RouterLink :to="{ name: 'browse', query: { categoryId: category.id } }">
              {{ category.name }}
              <span>{{ category.onSaleCount }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>

      <section v-if="newItems.length">
        <header class="home__header">
          <h2>More new items</h2>
          <RouterLink to="/items">See all items</RouterLink>
        </header>
        <ItemGrid :items="newItems" />
      </section>

      <section v-if="leaving.length">
        <header class="home__header">
          <h2>Their owners leave soon</h2>
          <RouterLink :to="{ name: 'browse', query: { leavingSoon: 'true' } }">See all of them</RouterLink>
        </header>
        <ItemGrid :items="leaving" />
      </section>
    </StateBlock>
  </div>
</template>

<style scoped>
.home {
  display: grid;
  gap: 4rem;
}

.home__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
  margin-bottom: 1.5rem;
}

.categories {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0 2rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.categories a {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.9rem 0;
  border-bottom: 1px solid var(--line);
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 700;
  text-decoration: none;
}

.categories a:hover {
  border-color: var(--gold);
  box-shadow: 0 2px 0 var(--gold);
}

.categories span {
  color: var(--ink-soft);
  font-family: var(--font-body);
  font-size: var(--text-small);
  font-weight: 500;
}

@media (max-width: 900px) {
  .categories {
    grid-template-columns: 1fr 1fr;
    gap: 0 1.25rem;
  }

  .categories a {
    font-size: 1rem;
  }
}
</style>
