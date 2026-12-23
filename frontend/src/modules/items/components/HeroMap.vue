<script setup>
// The first thing visitors see: a treasure map of the campus with real items on it.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import PriceTag from '@/components/PriceTag.vue'

defineProps({ items: { type: Array, default: () => [] } })

const router = useRouter()
const keyword = ref('')

// Positions on the map in percent. They follow the hills of the drawing.
const SPOTS = [
  { left: 2, top: 14 },
  { left: 56, top: 4 },
  { left: 28, top: 46 },
  { left: 76, top: 44 },
]

function search() {
  const text = keyword.value.trim()
  router.push({ path: '/items', query: text ? { keyword: text } : {} })
}
</script>

<template>
  <section class="hero">
    <div class="hero__inner">
      <div class="hero__text">
        <h1>The gold is already on campus</h1>
        <p>International students sell the books, bikes and lamps they no longer need. Find one, meet at the library, take it home.</p>
        <form class="hero__search" role="search" @submit.prevent="search">
          <el-input v-model="keyword" size="large" placeholder="What are you looking for?" aria-label="What are you looking for?" maxlength="80" />
          <el-button class="button-gold" size="large" native-type="submit">Search</el-button>
        </form>
      </div>

      <div class="hero__map">
        <RouterLink
          v-for="(item, index) in items.slice(0, SPOTS.length)"
          :key="item.id"
          class="find"
          :to="{ name: 'item', params: { id: item.id } }"
          :style="{ '--left': `${SPOTS[index].left}%`, '--top': `${SPOTS[index].top}%` }"
        >
          <img :src="item.coverUrl" alt="" width="120" height="120" />
          <PriceTag class="find__price" :price="item.price" />
          <span class="find__title">{{ item.title }}</span>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  overflow: hidden;
  background: var(--lake) url('/contours.svg') center / cover;
  color: var(--paper);
}

.hero__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  align-items: center;
  gap: 3rem;
  max-width: calc(var(--page-width) + 2 * var(--page-side));
  min-height: 540px;
  margin: 0 auto;
  padding: 3rem var(--page-side);
}

.hero__text {
  display: grid;
  gap: 1.5rem;
}

.hero h1 {
  max-width: 11ch;
  font-size: clamp(2.75rem, 1.6rem + 4.6vw, 5rem);
  font-weight: 800;
  line-height: 0.98;
  letter-spacing: -0.035em;
}

.hero p {
  max-width: 46ch;
  font-size: 1.15rem;
}

.hero__search {
  display: flex;
  gap: 0.6rem;
  max-width: 500px;
}

.hero__map {
  position: relative;
  height: 460px;
}

.find {
  position: absolute;
  top: var(--top);
  left: var(--left);
  width: 132px;
  color: var(--paper);
  text-decoration: none;
}

.find img {
  width: 132px;
  height: 132px;
  border: 4px solid var(--paper);
}

.find__price {
  position: absolute;
  top: 100px;
  left: -14px;
}

.find__title {
  display: block;
  margin-top: 0.4rem;
  padding-left: 0.25rem;
  font-size: var(--text-small);
  font-weight: 600;
  line-height: 1.3;
}

.find:hover .find__title {
  text-decoration: underline;
  text-decoration-color: var(--gold);
  text-decoration-thickness: 2px;
}

@media (max-width: 900px) {
  .hero__inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
    min-height: 0;
  }

  .hero__map {
    display: flex;
    gap: 1.75rem;
    height: auto;
    margin: 0 calc(-1 * var(--page-side));
    padding: 0 var(--page-side) 0.5rem calc(var(--page-side) + 14px);
    overflow-x: auto;
  }

  .find {
    position: relative;
    top: auto;
    left: auto;
    flex: none;
  }
}
</style>
