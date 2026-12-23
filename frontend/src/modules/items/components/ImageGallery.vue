<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  images: { type: Array, required: true },
  title: { type: String, required: true },
})

const current = ref(0)
watch(() => props.images, () => (current.value = 0))
</script>

<template>
  <div class="gallery">
    <img v-if="images[current]" class="gallery__main" :src="images[current].url" :alt="title" width="640" height="640" />
    <div v-if="images.length > 1" class="gallery__thumbs">
      <button
        v-for="(image, index) in images"
        :key="image.id"
        type="button"
        :class="{ active: index === current }"
        :aria-label="`Show picture ${index + 1}`"
        :aria-pressed="index === current"
        @click="current = index"
      >
        <img :src="image.url" alt="" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.gallery__main {
  width: 100%;
  aspect-ratio: 1;
  background: var(--mist);
  object-fit: contain;
}

.gallery__thumbs {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.gallery__thumbs button {
  padding: 0;
  border: 3px solid transparent;
  background: none;
  cursor: pointer;
}

.gallery__thumbs button.active {
  border-color: var(--gold);
}

.gallery__thumbs img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}
</style>
