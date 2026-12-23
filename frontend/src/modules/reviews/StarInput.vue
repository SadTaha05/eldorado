<script setup>
// Five big stars to choose from. Inside are normal radio buttons, so the keyboard works too.
import { ref } from 'vue'

const LABELS = { 1: 'Bad', 2: 'Not good', 3: 'Okay', 4: 'Good', 5: 'Excellent' }

const rating = defineModel({ type: Number, required: true })
const hovered = ref(0)
</script>

<template>
  <fieldset class="input" @pointerleave="hovered = 0">
    <legend class="visually-hidden">Your rating</legend>
    <label v-for="star in 5" :key="star" :class="{ gold: star <= (hovered || rating), chosen: star === rating }" @pointerenter="hovered = star">
      <input v-model="rating" type="radio" name="rating" :value="star" class="visually-hidden" />
      <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true">
        <path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z" />
      </svg>
      <span class="visually-hidden">{{ star }} {{ star === 1 ? 'star' : 'stars' }}, {{ LABELS[star] }}</span>
    </label>
    <strong aria-hidden="true">{{ LABELS[hovered || rating] }}</strong>
  </fieldset>
</template>

<style scoped>
.input {
  display: flex;
  align-items: center;
  gap: 0.15rem;
  margin: 0;
  padding: 0;
  border: 0;
}

label {
  position: relative;
  display: grid;
  border-radius: 8px;
  cursor: pointer;
}

label:has(:focus-visible) {
  outline: 3px solid var(--lake);
}

svg {
  fill: var(--paper);
  stroke: var(--ink-soft);
  stroke-linejoin: round;
  stroke-width: 1.4;
  transition:
    fill var(--quick),
    transform var(--calm) var(--spring);
}

.gold svg {
  fill: var(--gold);
  stroke: var(--ink);
}

.chosen svg {
  transform: scale(1.15) rotate(72deg);
}

strong {
  margin-left: 0.75rem;
}
</style>
