<script setup>
// The picture of a user, or the first letter of the name.
defineProps({
  name: { type: String, required: true },
  url: { type: String, default: null },
  size: { type: Number, default: 36 },
})
</script>

<template>
  <span class="avatar" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.45}px` }">
    <img v-if="url" :src="url" alt="" />
    <span v-else aria-hidden="true">{{ name.charAt(0).toUpperCase() }}</span>
  </span>
</template>

<style scoped>
.avatar {
  display: inline-grid;
  flex: none;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  background: var(--lake-light);
  color: var(--paper);
  font-family: var(--font-display);
  font-weight: 700;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
