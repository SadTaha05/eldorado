<script setup>
// The page address holds all filters, for example /items?categoryId=2&sort=price_asc
// So a result can be shared, and the Back button works.
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FilterPanel from './components/FilterPanel.vue'
import ItemGrid from './components/ItemGrid.vue'
import StateBlock from '@/components/StateBlock.vue'
import { fetchAndRemember, recall } from '@/api/knownAnswers'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Lowest price' },
  { value: 'price_desc', label: 'Highest price' },
  { value: 'popular', label: 'Most viewed' },
]

const route = useRoute()
const router = useRouter()

const result = ref({ items: [], total: 0, page: 1, pageSize: 12 })
const categories = ref([])
const meetupPoints = ref([])
const isLoading = ref(true)
const error = ref('')
const priceError = ref('')
const areFiltersOpen = ref(false)

const title = computed(() => {
  if (route.query.keyword) return `Results for "${route.query.keyword}"`
  const category = categories.value.find(({ id }) => id === Number(route.query.categoryId))
  return category?.name ?? 'All items'
})
const countText = computed(() => `${result.value.total} ${result.value.total === 1 ? 'item' : 'items'}`)

let lastRequest = 0

async function load() {
  const thisRequest = ++lastRequest
  const known = recall('/items', route.query)
  if (known) result.value = known
  isLoading.value = !known
  error.value = ''
  priceError.value = ''
  try {
    const answer = await fetchAndRemember('/items', route.query)
    if (thisRequest !== lastRequest) return // a newer search is already running
    result.value = answer
  } catch (failure) {
    if (thisRequest !== lastRequest) return
    priceError.value = failure.fields?.minPrice ?? failure.fields?.maxPrice ?? ''
    if (!priceError.value && isLoading.value) error.value = failure.message
  } finally {
    if (thisRequest === lastRequest) isLoading.value = false
  }
}

async function loadChoices() {
  categories.value = recall('/categories') ?? []
  meetupPoints.value = recall('/meetup-points') ?? []
  try {
    ;[categories.value, meetupPoints.value] = await Promise.all([fetchAndRemember('/categories'), fetchAndRemember('/meetup-points')])
  } catch {
    // The items still work without these two lists
  }
}

// Every change of a filter starts again at page 1
function changeFilters(changes) {
  router.push({ query: { ...route.query, page: undefined, ...changes } })
}

function clearFilters() {
  router.push({ query: {} })
}

function changePage(page) {
  router.push({ query: { ...route.query, page: page === 1 ? undefined : page } })
  window.scrollTo({ top: 0 })
}

watch(() => route.query, () => route.name === 'browse' && load())
load()
loadChoices()
</script>

<template>
  <div class="page browse">
    <aside class="browse__filters" :class="{ 'browse__filters--open': areFiltersOpen }">
      <FilterPanel
        :filters="route.query"
        :categories="categories"
        :meetup-points="meetupPoints"
        :price-error="priceError"
        @change="changeFilters"
        @clear="clearFilters"
      />
    </aside>

    <section class="browse__results">
      <header class="browse__header">
        <div>
          <h1>{{ title }}</h1>
          <p class="muted" aria-live="polite">{{ isLoading ? 'Searching' : countText }}</p>
        </div>
        <div class="browse__tools">
          <el-button class="browse__toggle" :aria-expanded="areFiltersOpen" @click="areFiltersOpen = !areFiltersOpen">
            {{ areFiltersOpen ? 'Hide filters' : 'Show filters' }}
          </el-button>
          <el-select
            class="browse__sort"
            :model-value="route.query.sort ?? 'newest'"
            aria-label="Sort by"
            @change="changeFilters({ sort: $event === 'newest' ? undefined : $event })"
          >
            <el-option v-for="option in SORT_OPTIONS" :key="option.value" v-bind="option" />
          </el-select>
        </div>
      </header>

      <StateBlock
        :loading="isLoading"
        :error="error"
        :empty="result.items.length === 0"
        empty-title="No items found"
        empty-text="Try another word, or remove some filters."
        @retry="load"
      >
        <template #loading><ItemGrid :loading-count="8" /></template>
        <template #empty-action><el-button type="primary" @click="clearFilters">Clear filters</el-button></template>

        <ItemGrid :items="result.items" />
        <el-pagination
          v-if="result.total > result.pageSize"
          class="browse__pages"
          layout="prev, pager, next"
          :current-page="result.page"
          :page-size="result.pageSize"
          :total="result.total"
          @current-change="changePage"
        />
      </StateBlock>
    </section>
  </div>
</template>

<style scoped>
.browse {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr);
  gap: 3.5rem;
}

.browse__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
}

.browse__header h1 {
  overflow-wrap: anywhere;
}

.browse__tools {
  display: flex;
  gap: 0.5rem;
}

.browse__toggle {
  display: none;
}

.browse__sort {
  width: 170px;
}

.browse__pages {
  justify-content: center;
  margin-top: 3rem;
}

@media (max-width: 900px) {
  .browse {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
  }

  .browse__filters {
    display: none;
    order: 1;
  }

  .browse__filters--open {
    display: block;
    order: 0;
  }

  .browse__results {
    order: 0;
  }

  .browse__toggle {
    display: inline-flex;
  }
}
</style>
