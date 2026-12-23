<script setup>
// The gold price tag. It is the sign of El Dorado, so prices always look like this.
// On a gold surface, --tag and --tag-text change its colours.
import { formatPrice } from '@/utils/format'

defineProps({
  price: { type: Number, required: true },
  large: { type: Boolean, default: false },
})
</script>

<template>
  <span class="price-tag" :class="{ 'price-tag--large': large }">{{ formatPrice(price) }}</span>
</template>

<style scoped>
.price-tag {
  --notch: 0.6em;
  display: inline-block;
  padding: 0.3em 0.75em 0.3em 1.45em;
  /* The small round hole, like on a real price tag */
  background: radial-gradient(circle at 0.92em 50%, transparent 0.17em, var(--tag, var(--gold)) 0.2em);
  color: var(--tag-text, var(--ink));
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 750;
  line-height: 1.2;
  white-space: nowrap;
  clip-path: polygon(var(--notch) 0, 100% 0, 100% 100%, var(--notch) 100%, 0 50%);
}

.price-tag--large {
  font-size: 2.3rem;
}
</style>
