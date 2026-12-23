<script setup>
import { computed, ref } from 'vue'
import PriceTag from '@/components/PriceTag.vue'
import HeartButton from '@/modules/favorites/HeartButton.vue'
import { CONDITION_LABELS, ITEM_STATUS, formatRelative } from '@/utils/format'
import { flyingCard, openCard } from '@/utils/openedItem'

const props = defineProps({ item: { type: Object, required: true } })
const card = ref(null)

const LEAVING_SOON_DAYS = 14
const leavingText = computed(() => {
  if (!props.item.availableUntil) return ''
  const days = Math.floor((new Date(`${props.item.availableUntil}T23:59:59`) - Date.now()) / 86400000)
  if (days > LEAVING_SOON_DAYS) return ''
  if (days <= 0) return 'Last day'
  return days === 1 ? '1 day left' : `${days} days left`
})
</script>

<template>
  <article ref="card" class="card">
    <div class="card__picture">
      <img
        v-if="item.coverUrl"
        :src="item.coverUrl"
        :alt="item.title"
        loading="lazy"
        width="480"
        height="480"
        :style="{ viewTransitionName: card && flyingCard === card ? 'item-picture' : 'none' }"
      />
      <PriceTag class="card__price" :price="item.price" />
      <span v-if="item.status !== 'ON_SALE'" class="card__status">{{ ITEM_STATUS[item.status].label }}</span>
      <HeartButton v-if="item.id" class="card__heart" :item="item" small />
    </div>
    <h3 class="card__title">
      <!-- The link covers the whole card -->
      <RouterLink :to="{ name: 'item', params: { id: item.id } }" @click="openCard(item, card)">{{ item.title }}</RouterLink>
    </h3>
    <p class="card__place">{{ item.meetupPoint.name }}</p>
    <p class="card__facts">
      <span>{{ CONDITION_LABELS[item.condition] }}</span>
      <span v-if="leavingText" class="card__leaving">{{ leavingText }}</span>
      <span v-else>{{ formatRelative(item.createdAt) }}</span>
    </p>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
}

.card__picture {
  position: relative;
  margin-bottom: 0.9rem;
}

.card__picture img {
  width: 100%;
  aspect-ratio: 1;
  background: var(--mist);
  object-fit: cover;
}

.card__picture:not(:has(img)) {
  aspect-ratio: 1;
  background: var(--mist);
}

.card__status {
  position: absolute;
  top: 0;
  left: 0;
  padding: 0.25rem 0.75rem;
  background: var(--lake);
  color: var(--paper);
  font-size: var(--text-small);
  font-weight: 700;
}

/* The heart must stay above the link that covers the whole card */
.card__heart {
  position: absolute;
  z-index: 1;
  top: 0.6rem;
  right: 0.6rem;
}

.card__price {
  position: absolute;
  bottom: 0.9rem;
  left: -0.45rem;
  transform-origin: 12% 50%;
}

.card__title {
  font-size: 1.15rem;
  line-height: 1.2;
}

.card__title a {
  color: var(--ink);
  text-decoration: none;
}

.card__title a::after {
  position: absolute;
  inset: 0;
  content: '';
}

.card:hover .card__title a {
  text-decoration: underline;
  text-decoration-color: var(--mark, var(--gold));
  text-decoration-thickness: 3px;
}

.card__title a:focus-visible {
  outline: none;
}

.card:has(a:focus-visible) {
  outline: 3px solid var(--gold);
  outline-offset: 6px;
}

.card__place,
.card__facts {
  color: var(--ink-soft);
  font-size: var(--text-small);
}

.card__place {
  margin-top: 0.3rem;
}

.card__facts {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 1rem;
}

.card__leaving {
  color: var(--clay);
  font-weight: 700;
}

@media (prefers-reduced-motion: no-preference) {
  .card:hover .card__price {
    animation: swing 0.9s ease-out;
  }
}
</style>
