<script setup>
// Shows a rating as gold stars, for example 4 of 5
defineProps({
  rating: { type: Number, required: true },
  size: { type: Number, default: 20 },
})
</script>

<template>
  <span class="stars" role="img" :aria-label="`${rating} of 5 stars`">
    <svg v-for="star in 5" :key="star" viewBox="0 0 24 24" :width="size" :height="size" :class="{ gold: star <= rating }">
      <path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z" />
    </svg>
  </span>
</template>

<style scoped>
.stars {
  display: inline-flex;
  gap: 2px;
}

svg {
  fill: var(--line);
}

.gold {
  fill: #d99e00;
}
</style>
