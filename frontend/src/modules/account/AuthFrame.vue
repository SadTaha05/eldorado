<script setup>
// Shared frame of the login page and the register page: the form on paper, next to it the map
import { onMounted, ref } from 'vue'
import FindPhoto from '@/modules/items/components/FindPhoto.vue'
import MapSurface from '@/components/MapSurface.vue'
import { http } from '@/api/http'

defineProps({ title: { type: String, required: true } })

const SPOTS = [
  { x: 26, y: 48, tilt: -6 },
  { x: 62, y: 60, tilt: 5 },
]
const finds = ref([])

onMounted(async () => {
  try {
    const { items } = await http.get('/items', { params: { pageSize: SPOTS.length, sort: 'popular' } })
    finds.value = items
  } catch {
    // The photos are only decoration here
  }
})
</script>

<template>
  <div class="auth">
    <section class="auth__form">
      <h1>{{ title }}</h1>
      <slot />
    </section>
    <MapSurface class="auth__side" draw :lantern="[52, 58]">
      <aside><slot name="side" /></aside>
      <div class="auth__finds">
        <FindPhoto
          v-for="(item, index) in finds"
          :key="item.id"
          :item="item"
          :style="{ '--x': `${SPOTS[index].x}%`, '--y': `${SPOTS[index].y}%`, '--tilt': `${SPOTS[index].tilt}deg` }"
        />
      </div>
    </MapSurface>
  </div>
</template>

<style scoped>
.auth {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  min-height: calc(100svh - 72px);
}

.auth__form {
  display: grid;
  align-content: start;
  gap: 1.75rem;
  width: 100%;
  max-width: calc(440px + 2 * var(--page-side));
  margin: 0 auto;
  padding: clamp(2.5rem, 7vh, 5rem) var(--page-side) 4rem;
}

.auth__side {
  display: grid;
  grid-template-rows: auto minmax(320px, 1fr);
  padding: clamp(2rem, 7vh, 5rem) clamp(1.5rem, 5vw, 5rem) 2rem;
}

.auth__side :deep(h2) {
  max-width: 13ch;
  font-size: clamp(2.2rem, 1.2rem + 3vw, 4rem);
  font-weight: 800;
  line-height: 0.96;
  letter-spacing: -0.03em;
}

.auth__finds {
  position: relative;
}

@media (max-width: 900px) {
  .auth {
    grid-template-columns: minmax(0, 1fr);
  }

  .auth__side {
    grid-template-rows: auto;
    padding: 2.5rem var(--page-side);
  }

  .auth__finds {
    display: none;
  }
}
</style>
