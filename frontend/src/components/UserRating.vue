<script setup>
// Stars, number of reviews and number of trades of a user
defineProps({ user: { type: Object, required: true } })
const STAR_COLORS = ['#d99e00', '#d99e00', '#d99e00']
</script>

<template>
  <p v-if="user.averageRating" class="rating">
    <el-rate :model-value="user.averageRating" disabled allow-half disabled-void-color="#b9c8c8" :colors="STAR_COLORS" />
    {{ user.averageRating }} from {{ user.reviewCount }} {{ user.reviewCount === 1 ? 'review' : 'reviews' }}
  </p>
  <p v-else class="muted">No reviews yet</p>
</template>

<style scoped>
.rating {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 0.5rem;
}
</style>
