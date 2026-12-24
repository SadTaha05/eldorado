<script setup>
// The part of the order page where buyer and seller review each other. It appears after the trade.
import { computed, ref, watch } from 'vue'
import ReviewCard from './ReviewCard.vue'
import ReviewForm from './ReviewForm.vue'
import { http } from '@/api/http'
import { formatDate } from '@/utils/format'

const props = defineProps({ order: { type: Object, required: true } })

const answer = ref(null)
const otherName = computed(() => (props.order.role === 'buyer' ? props.order.seller.name : props.order.buyer.name))

async function load() {
  if (props.order.status !== 'COMPLETED') return
  try {
    answer.value = await http.get(`/orders/${props.order.id}/reviews`)
  } catch {
    answer.value = null // the order page works without reviews
  }
}
// The order page loads the order again after every step and after every notification
watch(() => props.order, load, { immediate: true })
</script>

<template>
  <section v-if="answer && (answer.canReview || answer.reviews.length)">
    <div v-if="answer.canReview" class="ask">
      <h2>How was the trade with {{ otherName }}?</h2>
      <p>Your review helps the next student. You can write it until {{ formatDate(answer.reviewUntil) }}.</p>
      <ReviewForm :order-id="order.id" @saved="load" />
    </div>
    <template v-if="answer.reviews.length">
      <h2>Reviews of this trade</h2>
      <ReviewCard v-for="review in answer.reviews" :key="review.id" :review="review" @changed="load" />
    </template>
  </section>
</template>

<style scoped>
section {
  display: grid;
  gap: 1rem;
}

h2 {
  font-size: var(--text-large);
}

.ask {
  display: grid;
  gap: 0.75rem;
  padding: 1.75rem;
  background: var(--sun);
}

.ask h2 {
  font-size: 1.6rem;
}
</style>
