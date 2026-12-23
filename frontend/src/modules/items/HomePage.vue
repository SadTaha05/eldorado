<script setup>
import { computed, ref } from 'vue'
import FoldedMap from './components/FoldedMap.vue'
import HeroMap from './components/HeroMap.vue'
import ItemGrid from './components/ItemGrid.vue'
import StateBlock from '@/components/StateBlock.vue'
import { fetchAndRemember, recall } from '@/api/knownAnswers'

const newest = ref([])
const leaving = ref([])
const categories = ref([])
const isLoading = ref(true)
const error = ref('')

const HERO_ITEMS = 4
const newItems = computed(() => newest.value.slice(HERO_ITEMS))

const REQUESTS = [['/items', { pageSize: 12 }], ['/items', { leavingSoon: true, pageSize: 3 }], ['/categories']]

function show([newestResult, leavingResult, categoryList]) {
  newest.value = newestResult.items
  leaving.value = leavingResult.items
  categories.value = categoryList
  isLoading.value = false
}

async function load() {
  error.value = ''
  isLoading.value = true
  // Somebody who comes back sees the page at once
  const known = REQUESTS.map((request) => recall(...request))
  if (known.every(Boolean)) show(known)
  try {
    // Three requests at the same time are faster than one after the other
    show(await Promise.all(REQUESTS.map((request) => fetchAndRemember(...request))))
  } catch (failure) {
    if (isLoading.value) error.value = failure.message
    isLoading.value = false
  }
}

load()
</script>

<template>
  <HeroMap :items="newest" />

  <div class="home">
    <div v-if="categories.length" class="home__inner home__map"><FoldedMap :categories="categories" /></div>

    <div class="home__inner">
      <StateBlock
        :loading="isLoading"
        :error="error"
        :empty="newest.length === 0"
        empty-title="No items yet"
        empty-text="Be the first to sell something."
        @retry="load"
      >
        <template #loading><ItemGrid :loading-count="8" /></template>

        <section v-if="newItems.length">
          <header class="home__header">
            <h2>Fresh on the shelf</h2>
            <RouterLink to="/items">See all items</RouterLink>
          </header>
          <ItemGrid :items="newItems" />
        </section>
      </StateBlock>
    </div>

    <section v-if="leaving.length" class="leaving">
      <div class="home__inner leaving__inner">
        <header class="leaving__text">
          <h2>They fly home. Their things stay.</h2>
          <p>The owners of these items leave campus soon, so they answer fast and accept good offers.</p>
          <RouterLink class="leaving__link" :to="{ name: 'browse', query: { leavingSoon: 'true' } }">See everything that must go</RouterLink>
        </header>
        <ItemGrid class="leaving__items" :items="leaving" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  display: grid;
  gap: clamp(4rem, 8vw, 6.5rem);
}

.home__inner {
  width: 100%;
  max-width: calc(var(--page-width) + 2 * var(--page-side));
  margin: 0 auto;
  padding: 0 var(--page-side);
}

/* The paper map lies half on the water */
.home__map {
  position: relative;
  margin-top: -4.5rem;
}

.home__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
  margin-bottom: 1.75rem;
}

.leaving {
  --tag: var(--lake);
  --tag-text: var(--paper);
  --mark: var(--lake);
  padding: clamp(3rem, 7vw, 5.5rem) 0;
  background: var(--gold);
}

.leaving__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  align-items: center;
  gap: 2.5rem clamp(2rem, 5vw, 4.5rem);
}

.leaving__text {
  display: grid;
  justify-items: start;
  gap: 1.25rem;
}

.leaving h2 {
  font-size: clamp(2.2rem, 1.4rem + 2.6vw, 3.5rem);
  font-weight: 800;
  line-height: 0.98;
  letter-spacing: -0.026em;
}

.leaving__text p {
  max-width: 34ch;
  font-size: 1.1rem;
}

.leaving__link {
  color: var(--ink);
  font-weight: 700;
  text-decoration-thickness: 2px;
}

.leaving__items {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.leaving :deep(.card p),
.leaving :deep(.card__leaving) {
  color: var(--ink);
}


@media (max-width: 1000px) {
  .leaving__inner {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 620px) {
  .home__map {
    margin-top: -3.5rem;
    padding: 0;
  }

  /* Three cards in a row that you can push with a finger */
  .leaving__items {
    display: flex;
    margin: 0 calc(-1 * var(--page-side));
    padding: 0 var(--page-side) 0.5rem;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .leaving__items :deep(.card) {
    flex: 0 0 62%;
    scroll-snap-align: center;
  }
}
</style>
