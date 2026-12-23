<script setup>
// The categories as a paper map with folds. It unfolds when it comes into view.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { categoryArt } from '../categoryArt'

defineProps({ categories: { type: Array, required: true } })

const COLORS = ['--sky', '--peach', '--meadow', '--sun', '--lilac', '--gold', '--mint', '--peach']

const map = ref(null)
const isOpen = ref(false)
const observer = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return
    isOpen.value = true
    observer.disconnect()
  },
  { threshold: 0.25 },
)
onMounted(() => observer.observe(map.value))
onBeforeUnmount(() => observer.disconnect())
</script>

<template>
  <nav aria-label="Categories">
    <ul ref="map" class="map" :class="{ 'map--open': isOpen }">
      <li v-for="(category, index) in categories" :key="category.id" :style="{ '--color': `var(${COLORS[index % COLORS.length]})`, '--turn': index % 4 }">
        <RouterLink :to="{ name: 'browse', query: { categoryId: category.id } }">
          <span class="map__name">{{ category.name }}</span>
          <span class="map__count">{{ category.onSaleCount }} on sale</span>
          <img :src="categoryArt(category.name)" alt="" width="200" height="200" />
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.map {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: 0;
  padding: 0;
  filter: drop-shadow(0 22px 26px rgb(8 40 46 / 0.22));
  list-style: none;
  perspective: 1600px;
}

.map li {
  position: relative;
  background: var(--color);
}

/* The light falls from the left, so every second part of the folded paper is darker */
.map li::before {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgb(16 38 43 / 0.13), transparent 38%);
  content: '';
  pointer-events: none;
}

.map li:nth-child(even)::before {
  background: linear-gradient(270deg, rgb(255 255 255 / 0.4), transparent 45%);
}

.map a {
  position: relative;
  display: grid;
  align-content: start;
  gap: 0.15rem;
  height: 232px;
  padding: 1.35rem 1.4rem;
  overflow: hidden;
  color: var(--ink);
  text-decoration: none;
}

.map__name {
  z-index: 1;
  max-width: 9ch;
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 0.9rem + 0.9vw, 1.6rem);
  font-weight: 750;
  line-height: 1.05;
  letter-spacing: -0.02em;
}

.map__count {
  z-index: 1;
  font-size: var(--text-small);
  font-weight: 600;
}

.map img {
  position: absolute;
  right: -14px;
  bottom: -22px;
  width: 188px;
  height: 188px;
  transform-origin: 60% 90%;
  transition: transform var(--calm) var(--spring);
}

.map a:hover img,
.map a:focus-visible img {
  transform: translate(-6px, -14px) rotate(-5deg) scale(1.1);
}

.map a:hover .map__name {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 0.15em;
}

.map a:focus-visible {
  outline: 4px solid var(--lake);
  outline-offset: -4px;
}

@media (prefers-reduced-motion: no-preference) {
  .map li {
    transform-origin: left;
  }

  .map:not(.map--open) li {
    opacity: 0;
    transform: rotateY(88deg);
  }

  .map:not(.map--open) li:nth-child(even) {
    transform: rotateY(-88deg);
  }

  .map--open li {
    transition:
      transform 620ms var(--settle) calc(var(--turn) * 130ms),
      opacity 120ms calc(var(--turn) * 130ms);
  }
}

@media (max-width: 900px) {
  .map {
    grid-template-columns: 1fr 1fr;
  }

  .map li {
    --turn: 0;
  }

  .map li:nth-child(even) {
    --turn: 1;
  }

  .map a {
    height: 176px;
    padding: 1rem;
  }

  .map img {
    right: -18px;
    width: 138px;
    height: 138px;
  }
}
</style>
