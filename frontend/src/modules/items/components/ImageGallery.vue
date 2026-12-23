<script setup>
import { computed, ref, watch } from 'vue'
import { flyingCard } from '@/utils/openedItem'

const props = defineProps({
  images: { type: Array, required: true },
  title: { type: String, required: true },
})

const current = ref(0)
const isLarge = ref(false)
const addresses = computed(() => props.images.map(({ url }) => url))
watch(() => props.images, () => (current.value = 0))
</script>

<template>
  <div class="gallery" :style="{ viewTransitionName: flyingCard ? 'none' : 'item-picture' }">
    <button v-if="images[current]" type="button" class="gallery__main" aria-label="Show the picture in full size" @click="isLarge = true">
      <Transition name="fade">
        <img :key="images[current].url" :src="images[current].url" :alt="title" width="640" height="640" />
      </Transition>
    </button>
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
    <el-image-viewer v-if="isLarge" :url-list="addresses" :initial-index="current" teleported hide-on-click-modal @close="isLarge = false" />
  </div>
</template>

<style scoped>
.gallery button {
  display: block;
  padding: 0;
  border: 0;
  background: none;
}

.gallery .gallery__main {
  position: relative;
  width: 100%;
  overflow: hidden;
  aspect-ratio: 1;
  background: var(--mist);
  cursor: zoom-in;
}

.gallery__main img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 260ms;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.gallery__thumbs {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.6rem;
  margin-top: 0.6rem;
}

.gallery__thumbs button {
  border: 3px solid transparent;
  cursor: pointer;
  transition: border-color var(--quick);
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
