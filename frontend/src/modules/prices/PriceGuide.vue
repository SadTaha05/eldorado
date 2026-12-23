<script>
// The guide of a category changes slowly, so every category is loaded only once
const guides = new Map()
</script>

<script setup>
// What did other students pay in this category? A line from the lowest to the highest price.
import { computed, ref, watch } from 'vue'
import { judge, positionOf } from './priceScale'
import { http } from '@/api/http'
import { formatPrice } from '@/utils/format'

const props = defineProps({
  categoryId: { type: Number, default: null },
  // The price of this item. Without it, only the line is shown.
  price: { type: Number, default: null },
})

const guide = ref(null)
const hasPrice = computed(() => Number.isFinite(props.price))

watch(
  () => props.categoryId,
  async (id) => {
    guide.value = null
    if (!id) return
    if (!guides.has(id)) guides.set(id, http.get(`/categories/${id}/price-guide`))
    try {
      const answer = await guides.get(id)
      if (id === props.categoryId) guide.value = answer // the user did not change the category again
    } catch {
      guides.delete(id) // try again the next time
    }
  },
  { immediate: true },
)
</script>

<template>
  <section v-if="guide?.isAvailable" class="guide" aria-label="Price guide">
    <p>
      <strong>{{ formatPrice(guide.average) }}</strong> is the usual price in {{ guide.category.name }}
      <span class="muted">({{ guide.trades }} trades in {{ guide.days }} days)</span>
    </p>
    <div class="guide__line" aria-hidden="true">
      <span class="guide__average" :style="{ left: `${positionOf(guide.average, guide)}%` }"></span>
      <span v-if="hasPrice" class="guide__pin" :style="{ left: `${positionOf(price, guide)}%` }"></span>
    </div>
    <p class="guide__ends">
      <span>{{ formatPrice(guide.lowest) }}</span>
      <span>{{ formatPrice(guide.highest) }}</span>
    </p>
    <p v-if="hasPrice" class="guide__verdict">{{ formatPrice(price) }}: {{ judge(price, guide) }}</p>
  </section>
</template>

<style scoped>
.guide {
  display: grid;
  gap: 0.5rem;
  padding: 1.25rem 1.5rem;
  background: var(--mist);
}

.guide__line {
  position: relative;
  height: 12px;
  margin: 1.1rem 10px 0;
  background: linear-gradient(90deg, var(--meadow), var(--sun), var(--peach));
}

.guide__average {
  position: absolute;
  top: -4px;
  width: 2px;
  height: 20px;
  background: var(--ink);
}

/* The gold coin shows the price of this item */
.guide__pin {
  position: absolute;
  top: 50%;
  width: 26px;
  height: 26px;
  border: 5px solid var(--lake);
  border-radius: 50%;
  background: var(--gold);
  transform: translate(-50%, -50%);
  transition: left 600ms var(--spring);
}

.guide__ends {
  display: flex;
  justify-content: space-between;
  font-size: var(--text-small);
  font-weight: 600;
}

.guide__verdict {
  font-weight: 600;
}
</style>
