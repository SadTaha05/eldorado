<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import MapSurface from '@/components/MapSurface.vue'
import PriceTag from '@/components/PriceTag.vue'
import StateBlock from '@/components/StateBlock.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { categoryArt } from '@/modules/items/categoryArt'
import { http } from '@/api/http'

const STEPS = [
  { title: 'Find an item', text: 'Search by word, category, price, condition or meet-up point. Read how the seller used the item.', color: '--sky' },
  { title: 'Send a request', text: 'Offer a price and choose a meet-up point and a time. The seller accepts or rejects your request.', color: '--peach' },
  { title: 'Meet on campus', text: 'Look at the item and try it out. Then pay the seller directly, in cash or with your phone.', color: '--meadow' },
  { title: 'Confirm and review', text: 'Confirm that you have the item. Then both of you write a short review.', color: '--sun' },
]

const SAFETY_RULES = [
  'Meet at one of the public meet-up points, during the day if you can.',
  'Never pay before you have seen and checked the item.',
  'Keep the conversation on El Dorado, so an admin can help if there is a problem.',
  'Something feels wrong? Leave, and report the item or the user.',
]

const points = ref([])
const isLoading = ref(true)
const error = ref('')

async function load() {
  error.value = ''
  isLoading.value = true
  try {
    points.value = await http.get('/meetup-points')
  } catch (failure) {
    error.value = failure.message
  } finally {
    isLoading.value = false
  }
}

// The path turns gold while the visitor scrolls down
const steps = ref(null)
const walked = ref(0)

function measure() {
  const { top, height } = steps.value.getBoundingClientRect()
  walked.value = Math.min(Math.max((window.innerHeight * 0.6 - top) / height, 0), 1)
}

onMounted(() => {
  load()
  measure()
  window.addEventListener('scroll', measure, { passive: true })
  window.addEventListener('resize', measure)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', measure)
  window.removeEventListener('resize', measure)
})
</script>

<template>
  <div class="page how">
    <header class="how__intro">
      <h1>How a trade works</h1>
      <p>Everybody on El Dorado is an international student of the university. You meet in person, so there is no delivery and no online payment.</p>
    </header>

    <ol ref="steps" class="steps" :style="{ '--walked': walked }">
      <li v-for="(step, index) in STEPS" :key="step.title" class="steps__item" :class="{ 'steps__item--reached': walked >= (index + 0.35) / STEPS.length }">
        <div class="steps__text">
          <h2>{{ step.title }}</h2>
          <p>{{ step.text }}</p>
        </div>
        <div class="steps__mark" aria-hidden="true">{{ index + 1 }}</div>

        <!-- A small picture of what happens on the screen or on campus -->
        <div class="scene" :style="{ background: `var(${step.color})` }" aria-hidden="true">
          <img v-if="index === 0" class="scene__item" :src="categoryArt('Books')" alt="" />
          <div v-else-if="index === 1" class="scene__note">
            <UserAvatar name="Omar" :size="40" />
            <span>Omar offers <PriceTag :price="85" /></span>
          </div>
          <template v-else-if="index === 2">
            <img class="scene__item" :src="categoryArt('Bikes')" alt="" />
            <UserAvatar class="scene__person scene__person--left" name="Omar" :size="56" />
            <UserAvatar class="scene__person scene__person--right" name="Amina" :size="56" />
          </template>
          <div v-else class="scene__stars">
            <svg v-for="star in 5" :key="star" viewBox="0 0 24 24" :style="{ '--late': star }">
              <path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z" />
            </svg>
          </div>
        </div>
      </li>
    </ol>
  </div>

  <MapSurface class="safety" :lantern="[78, 40]">
    <section class="safety__inner">
      <h2>Trade safely</h2>
      <ul>
        <li v-for="rule in SAFETY_RULES" :key="rule">{{ rule }}</li>
      </ul>
    </section>
  </MapSurface>

  <section class="page">
    <h2>Meet-up points on campus</h2>
    <StateBlock :loading="isLoading" :error="error" :empty="points.length === 0" empty-title="No meet-up points yet" @retry="load">
      <ul class="points">
        <li v-for="point in points" :key="point.id">
          <RouterLink :to="{ name: 'browse', query: { meetupPointId: point.id } }">{{ point.name }}</RouterLink>
          <span class="muted">{{ point.description }}</span>
        </li>
      </ul>
    </StateBlock>
  </section>
</template>

<style scoped>
.how {
  display: grid;
  gap: 4.5rem;
}

.how__intro {
  display: grid;
  gap: 1.25rem;
  max-width: 62ch;
  font-size: 1.15rem;
}

.steps {
  position: relative;
  display: grid;
  gap: clamp(3rem, 7vw, 5rem);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* The dotted path between the steps: a grey one, and a gold one on top that grows */
.steps::before,
.steps::after {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(50% - 4px);
  border-left: 8px dotted var(--line);
  content: '';
}

.steps::after {
  border-color: var(--gold);
  clip-path: inset(0 0 calc((1 - var(--walked)) * 100%) 0);
}

.steps__item {
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 84px minmax(0, 1fr);
  align-items: center;
  gap: clamp(1rem, 4vw, 3.5rem);
}

.steps__item:nth-child(even) .steps__text {
  order: 3;
}

.steps__item:nth-child(even) .steps__mark {
  order: 2;
}

.steps__text {
  display: grid;
  gap: 0.6rem;
}

.steps__text p {
  max-width: 42ch;
  font-size: 1.1rem;
}

.steps__mark {
  display: grid;
  width: 84px;
  height: 84px;
  border: 8px solid var(--paper);
  border-radius: 50%;
  background: var(--line);
  color: var(--ink-soft);
  font-family: var(--font-display);
  font-size: 2.2rem;
  font-weight: 800;
  place-items: center;
  transition:
    background var(--calm),
    color var(--calm),
    transform var(--calm) var(--spring);
}

.steps__item--reached .steps__mark {
  background: var(--gold);
  color: var(--ink);
  transform: scale(1.12);
}

.scene {
  position: relative;
  display: grid;
  height: clamp(200px, 22vw, 280px);
  overflow: hidden;
  grid-template-rows: 100%;
  place-items: center;
}

.scene__item {
  width: auto;
  height: 82%;
}

.scene__note {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1rem 1.25rem;
  background: var(--paper);
  font-size: 1.1rem;
  font-weight: 650;
  box-shadow: 0 16px 26px -16px rgb(3 20 24 / 0.55);
}

.scene__person {
  position: absolute;
  bottom: 14%;
  transition: transform 700ms var(--settle);
}

.scene__person--left {
  left: 6%;
}

.scene__person--right {
  right: 6%;
}

.scene__stars {
  display: flex;
  gap: 0.35rem;
}

.scene__stars svg {
  width: clamp(30px, 4vw, 52px);
  fill: var(--gold);
  stroke: var(--ink);
  stroke-linejoin: round;
  stroke-width: 1.6;
}

/* The scenes wait until the path arrives */
@media (prefers-reduced-motion: no-preference) {
  .scene__item,
  .scene__note,
  .scene__stars svg {
    transition:
      transform var(--calm) var(--spring),
      opacity var(--quick);
  }

  .steps__item:not(.steps__item--reached) .scene__item {
    transform: translateY(24%) rotate(-8deg);
  }

  .steps__item:not(.steps__item--reached) .scene__note {
    opacity: 0;
    transform: translateX(-50%) rotate(-6deg);
  }

  .steps__item:not(.steps__item--reached) .scene__person--left {
    transform: translateX(-180%);
  }

  .steps__item:not(.steps__item--reached) .scene__person--right {
    transform: translateX(180%);
  }

  .scene__stars svg {
    transition-delay: calc(var(--late) * 80ms);
  }

  .steps__item:not(.steps__item--reached) .scene__stars svg {
    opacity: 0;
    transform: scale(0) rotate(-90deg);
  }
}

.safety__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
  gap: 2rem 4rem;
  max-width: calc(var(--page-width) + 2 * var(--page-side));
  margin: 0 auto;
  padding: clamp(3rem, 7vw, 5.5rem) var(--page-side);
}

.safety h2 {
  max-width: 8ch;
  font-size: clamp(2.4rem, 1.2rem + 4vw, 4.25rem);
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.03em;
}

.safety ul {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding-left: 1.4rem;
  font-size: 1.15rem;
}

.safety li::marker {
  color: var(--gold);
}

.points {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: 0 3rem;
  margin: 1.5rem 0 0;
  padding: 0;
  list-style: none;
}

.points li {
  display: grid;
  padding: 1rem 0;
  border-top: 1px solid var(--line);
}

.points a {
  color: var(--ink);
  font-size: 1.1rem;
  font-weight: 700;
  text-decoration-color: var(--line-strong);
}

.points a:hover {
  text-decoration-color: var(--gold);
  text-decoration-thickness: 3px;
}

@media (max-width: 760px) {
  .steps::before,
  .steps::after {
    left: 24px;
  }

  .steps__item {
    grid-template-columns: 56px minmax(0, 1fr);
  }

  .steps__item .steps__mark,
  .steps__item:nth-child(even) .steps__mark {
    grid-row: 1;
    grid-column: 1;
    width: 56px;
    height: 56px;
    border-width: 5px;
    font-size: 1.5rem;
  }

  .steps__item .steps__text,
  .steps__item:nth-child(even) .steps__text {
    grid-column: 2;
    order: 0;
  }

  .scene {
    grid-column: 2;
  }

  .safety__inner {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
