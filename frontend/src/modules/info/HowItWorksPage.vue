<script setup>
import { onMounted, ref } from 'vue'
import StateBlock from '@/components/StateBlock.vue'
import { http } from '@/api/http'

const STEPS = [
  { title: 'Find an item', text: 'Search by word, category, price, condition or meet-up point. Read how the seller used the item.' },
  { title: 'Send a request', text: 'Offer a price and choose a meet-up point and a time. The seller accepts or rejects your request.' },
  { title: 'Meet on campus', text: 'Look at the item and try it out. Then pay the seller directly, in cash or with your phone.' },
  { title: 'Confirm and review', text: 'Confirm that you have the item. Then both of you write a short review.' },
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

onMounted(load)
</script>

<template>
  <div class="page how">
    <header class="how__intro">
      <h1>How a trade works</h1>
      <p>Everybody on El Dorado is an international student of the university. You meet in person, so there is no delivery and no online payment.</p>
    </header>

    <ol class="steps">
      <li v-for="step in STEPS" :key="step.title" class="steps__item">
        <h2>{{ step.title }}</h2>
        <p>{{ step.text }}</p>
      </li>
    </ol>

    <section class="safety">
      <h2>Trade safely</h2>
      <ul>
        <li v-for="rule in SAFETY_RULES" :key="rule">{{ rule }}</li>
      </ul>
    </section>

    <section>
      <h2>Meet-up points on campus</h2>
      <StateBlock :loading="isLoading" :error="error" :empty="points.length === 0" empty-title="No meet-up points yet" @retry="load">
        <dl class="points">
          <div v-for="point in points" :key="point.id">
            <dt>{{ point.name }}</dt>
            <dd>{{ point.description }}</dd>
          </div>
        </dl>
      </StateBlock>
    </section>
  </div>
</template>

<style scoped>
.how {
  display: grid;
  gap: 4rem;
}

.how__intro {
  display: grid;
  gap: 1rem;
  max-width: 62ch;
}

.steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 2.5rem 2rem;
  margin: 0;
  padding: 0;
  counter-reset: step;
  list-style: none;
}

.steps__item {
  display: grid;
  align-content: start;
  gap: 0.5rem;
  counter-increment: step;
}

.steps__item::before {
  content: counter(step);
  color: var(--gold);
  font-family: var(--font-display);
  font-size: 4.5rem;
  font-weight: 800;
  line-height: 0.9;
  -webkit-text-stroke: 3px var(--lake);
  paint-order: stroke fill;
}

.steps__item h2 {
  font-size: var(--text-large);
}

.safety {
  padding: clamp(1.5rem, 4vw, 3rem);
  background: var(--lake) url('/contours.svg') center / cover;
  color: var(--paper);
}

.safety ul {
  display: grid;
  gap: 0.75rem;
  max-width: 62ch;
  margin: 1.25rem 0 0;
  padding-left: 1.25rem;
}

.safety li::marker {
  color: var(--gold);
}

.points {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: 0 3rem;
  margin: 1rem 0 0;
}

.points > div {
  padding: 1rem 0;
  border-top: 1px solid var(--line);
}

.points dt {
  font-weight: 700;
}

.points dd {
  margin: 0;
  color: var(--ink-soft);
}
</style>
