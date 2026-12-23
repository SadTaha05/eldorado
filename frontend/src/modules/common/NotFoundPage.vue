<script setup>
// A small game for lost visitors: only the light of the lantern shows the hidden coin.
import { ref } from 'vue'
import MapSurface from '@/components/MapSurface.vue'
import { throwCoins } from '@/utils/motion'

const coin = ref(null)
const isFound = ref(false)

function find() {
  isFound.value = true
  throwCoins(coin.value)
}
</script>

<template>
  <MapSurface class="lost" :lantern="[30, 40]">
    <div class="lost__text">
      <h1>{{ isFound ? 'You found gold anyway' : 'No gold at this address' }}</h1>
      <p>
        {{
          isFound
            ? 'Not bad for a page that does not exist. There is more on the home page.'
            : 'The page does not exist, or it has moved. But one coin is hidden here. Move your lantern to find it.'
        }}
      </p>
      <RouterLink to="/">Go to the home page</RouterLink>
    </div>
    <div class="lost__dark">
      <button ref="coin" type="button" class="lost__coin" :class="{ 'lost__coin--found': isFound }" aria-label="Take the hidden coin" @click="find">
        <svg viewBox="0 0 48 48" width="64" height="64" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="var(--gold)" />
          <path d="M8 27h7v-6h5v-6h8v6h5v6h7M12 34h24" fill="none" stroke="var(--lake)" stroke-width="4" />
        </svg>
      </button>
    </div>
  </MapSurface>
</template>

<style scoped>
.lost {
  display: grid;
  align-content: center;
  min-height: calc(100svh - 72px);
}

.lost__text {
  z-index: 1;
  display: grid;
  justify-items: start;
  gap: 1.5rem;
  width: 100%;
  max-width: calc(var(--page-width) + 2 * var(--page-side));
  margin: 0 auto;
  padding: 4rem var(--page-side) 14rem;
  pointer-events: none;
}

.lost__text a {
  color: var(--paper);
  font-weight: 700;
  text-decoration-color: var(--gold);
  text-decoration-thickness: 3px;
  pointer-events: auto;
}

.lost h1 {
  max-width: 11ch;
  font-size: clamp(3rem, 1.4rem + 6vw, 6rem);
  font-weight: 800;
  line-height: 0.94;
  letter-spacing: -0.032em;
}

.lost p {
  max-width: 44ch;
  font-size: 1.15rem;
}

/* Everything in this layer is only visible near the lantern */
.lost__dark {
  position: absolute;
  inset: 0;
  mask-image: radial-gradient(circle at var(--x) var(--y), #000 40px, transparent 170px);
}

.lost__coin {
  position: absolute;
  right: 14%;
  bottom: 16%;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
}

.lost__dark:has(.lost__coin:focus-visible),
.lost__dark:has(.lost__coin--found) {
  mask-image: none;
}

.lost__coin--found {
  transform: scale(1.4);
  transition: transform var(--calm) var(--spring);
}
</style>
