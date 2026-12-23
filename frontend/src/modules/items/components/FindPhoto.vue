<script setup>
// A photo that lies on the treasure map
import { ref } from 'vue'
import PriceTag from '@/components/PriceTag.vue'
import { flyingCard, openCard } from '@/utils/openedItem'

defineProps({ item: { type: Object, required: true } })
const card = ref(null)
</script>

<template>
  <RouterLink :to="{ name: 'item', params: { id: item.id } }" class="find" @click="openCard(item, card)">
    <span ref="card" class="find__card">
      <img
        v-if="item.coverUrl"
        :src="item.coverUrl"
        alt=""
        width="160"
        height="160"
        :style="{ viewTransitionName: card && flyingCard === card ? 'item-picture' : 'none' }"
      />
      <PriceTag class="find__price" :price="item.price" />
      <span class="find__title">{{ item.title }}</span>
    </span>
  </RouterLink>
</template>

<style scoped>
.find {
  position: absolute;
  top: var(--y);
  left: var(--x);
  width: clamp(138px, 12.4vw, 172px);
  color: var(--ink);
  text-decoration: none;
  transform: translate(-50%, -50%);
}

.find__card {
  position: relative;
  display: block;
  padding: 7px 7px 0;
  background: var(--paper);
  box-shadow: 0 18px 30px -14px rgb(3 20 24 / 0.75);
  transform: rotate(var(--tilt, 0deg));
  transition:
    transform var(--calm) var(--spring),
    opacity var(--quick);
}

.find img {
  width: 100%;
  aspect-ratio: 1;
  background: var(--mist);
  object-fit: cover;
}

.find__price {
  position: absolute;
  top: 0.9rem;
  left: -0.85rem;
  transform-origin: 12% 50%;
}

.find__title {
  display: block;
  padding: 0.5rem 0.15rem 0.6rem;
  overflow: hidden;
  font-size: var(--text-small);
  font-weight: 650;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.find:hover {
  z-index: 1;
}

.find:hover .find__card {
  transform: rotate(0deg) scale(1.07);
}

.find:focus-visible {
  outline-offset: 10px;
}

.find--hidden .find__card {
  opacity: 0;
  transform: rotate(calc(var(--tilt) * 5)) scale(0.4);
}

@media (prefers-reduced-motion: no-preference) {
  .find:hover .find__price {
    animation: swing 0.9s ease-out;
  }
}

@media (max-width: 900px) {
  .find {
    position: relative;
    top: auto;
    left: auto;
    flex: none;
    width: 150px;
    scroll-snap-align: center;
    transform: none;
  }

  .find--hidden .find__card {
    opacity: 1;
    transform: rotate(var(--tilt));
  }
}
</style>
