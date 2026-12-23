<script>
// The trail draws itself only once, not every time somebody comes back to the home page
let wasShown = false
</script>

<script setup>
// The first thing visitors see: a treasure map of the campus with real items on it.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import FindPhoto from './FindPhoto.vue'
import MapSurface from '@/components/MapSurface.vue'
import { play } from '@/utils/motion'

const props = defineProps({ items: { type: Array, default: () => [] } })

const router = useRouter()
const keyword = ref('')

// Where the photos lie on the map: the middle of each photo in percent, and how crooked it lies.
// "at" says how far the trail must be drawn before the photo appears.
const SPOTS = [
  { x: 17, y: 24, tilt: -5, at: 0.16 },
  { x: 47, y: 55, tilt: 4, at: 0.4 },
  { x: 83, y: 23, tilt: -3, at: 0.62 },
  { x: 84, y: 76, tilt: 5, at: 0.8 },
]
const START = { x: -14, y: 72 }
const GOAL = { x: 43, y: 92 } // the X: here could be the item of the visitor

const finds = computed(() => props.items.slice(0, SPOTS.length))

const map = ref(null)
const mapSurface = ref(null)
const trail = ref(null)
const size = ref({ width: 0, height: 0 })
const progress = ref(wasShown ? 1 : 0)
let stop = () => {}

// A soft line through all places (Catmull-Rom spline as Bezier curves)
const trailPath = computed(() => {
  const { width, height } = size.value
  const points = [START, ...SPOTS, GOAL].map(({ x, y }) => ({ x: (x * width) / 100, y: (y * height) / 100 }))
  const at = (index) => points[Math.min(Math.max(index, 0), points.length - 1)]
  const curves = points.slice(1).map((end, index) => {
    const start = points[index]
    const first = { x: start.x + (end.x - at(index - 1).x) / 6, y: start.y + (end.y - at(index - 1).y) / 6 }
    const second = { x: end.x - (at(index + 2).x - start.x) / 6, y: end.y - (at(index + 2).y - start.y) / 6 }
    return `C${first.x} ${first.y} ${second.x} ${second.y} ${end.x} ${end.y}`
  })
  return `M${points[0].x} ${points[0].y}${curves.join('')}`
})

const observer = new ResizeObserver(([entry]) => {
  size.value = { width: entry.contentRect.width, height: entry.contentRect.height }
})

// The lantern walks along the trail and finds one photo after the other
function walk() {
  wasShown = true
  const line = trail.value
  stop = play({
    duration: 2600,
    ease: (part) => part,
    onStep(part) {
      progress.value = part
      if (!line || !size.value.width || part === 1) return
      const { x, y } = line.getPointAtLength(line.getTotalLength() * part)
      mapSurface.value?.moveTo(x + map.value.offsetLeft, y + map.value.offsetTop)
    },
    onEnd: () => mapSurface.value?.goHome(),
  })
}

watch(finds, async (list) => {
  if (!list.length || progress.value === 1) return
  await nextTick()
  walk()
})
onMounted(() => observer.observe(map.value))
onBeforeUnmount(() => {
  observer.disconnect()
  stop()
})

function search() {
  const text = keyword.value.trim()
  router.push({ path: '/items', query: text ? { keyword: text } : {} })
}
</script>

<template>
  <MapSurface ref="mapSurface" class="hero" draw :lantern="[74, 46]">
    <div class="hero__inner">
      <div class="hero__text">
        <h1>The gold is already on campus</h1>
        <p>International students sell the books, bikes and lamps they no longer need. Find one, meet at the library, take it home.</p>
        <form class="hero__search" role="search" @submit.prevent="search">
          <el-input v-model="keyword" size="large" placeholder="What are you looking for?" aria-label="What are you looking for?" maxlength="80" />
          <el-button class="button-gold" size="large" native-type="submit">Search</el-button>
        </form>
      </div>

      <div ref="map" class="hero__map">
        <svg v-if="size.width" class="trail" aria-hidden="true">
          <mask id="trail-mask" maskUnits="userSpaceOnUse" x="-20%" y="0" width="140%" height="120%">
            <path ref="trail" :d="trailPath" pathLength="1" stroke-dasharray="1" :stroke-dashoffset="1 - progress" stroke="#fff" stroke-width="12" />
          </mask>
          <path class="trail__line" :d="trailPath" mask="url(#trail-mask)" />
        </svg>
        <FindPhoto
          v-for="(item, index) in finds"
          :key="item.id"
          :item="item"
          :class="{ 'find--hidden': progress < SPOTS[index].at }"
          :style="{ '--x': `${SPOTS[index].x}%`, '--y': `${SPOTS[index].y}%`, '--tilt': `${SPOTS[index].tilt}deg` }"
        />
        <RouterLink
          v-if="finds.length"
          to="/sell"
          class="goal"
          :class="{ 'goal--hidden': progress < 1 }"
          :style="{ left: `${GOAL.x}%`, top: `${GOAL.y}%` }"
        >
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
            <path d="M8 9l28 27" />
            <path d="M37 7L9 37" />
          </svg>
          Sell yours here
        </RouterLink>
      </div>
    </div>
  </MapSurface>
</template>

<style scoped>
.hero__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr);
  align-items: center;
  gap: clamp(2rem, 5vw, 5rem);
  max-width: calc(var(--page-width) + 2 * var(--page-side));
  min-height: min(760px, calc(100svh - 72px));
  margin: 0 auto;
  padding: 3.5rem var(--page-side) 7.5rem;
}

.hero__text {
  display: grid;
  gap: 1.75rem;
}

.hero h1 {
  max-width: 9ch;
  font-size: clamp(3.1rem, 1.3rem + 6.2vw, 6.4rem);
  font-weight: 800;
  line-height: 0.92;
  letter-spacing: -0.032em;
}

.hero p {
  max-width: 42ch;
  font-size: 1.2rem;
}

.hero__search {
  display: flex;
  gap: 0.6rem;
  max-width: 500px;
}

.hero__map {
  position: relative;
  height: clamp(480px, 42vw, 580px);
}

.trail {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: none;
}

.trail__line {
  stroke: var(--gold);
  stroke-dasharray: 2 13;
  stroke-linecap: round;
  stroke-width: 5;
}

.goal {
  position: absolute;
  display: flex;
  flex-direction: column; /* the words stand below the X, so the trail does not run through them */
  align-items: center;
  gap: 0.2rem;
  color: var(--paper);
  font-weight: 700;
  text-decoration: none;
  transform: translate(-50%, -22px); /* the middle of the X lies on the point */
  transition: opacity var(--calm);
}

.goal path {
  fill: none;
  stroke: var(--gold);
  stroke-linecap: round;
  stroke-width: 8;
}

.goal:hover {
  text-decoration: underline;
  text-decoration-color: var(--gold);
  text-decoration-thickness: 3px;
}

.goal svg {
  transition: transform var(--calm) var(--spring);
}

.goal:hover svg {
  transform: rotate(90deg);
}

.goal--hidden {
  opacity: 0;
}

.goal--hidden svg {
  transform: scale(0);
}

@media (max-width: 900px) {
  .hero__inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 2.25rem;
    min-height: 0;
    padding-top: 2.5rem;
    padding-bottom: 5.5rem;
  }

  /* On a phone the photos lie in a row that you can push with a finger */
  .hero__map {
    display: flex;
    gap: 1.1rem;
    height: auto;
    margin: 0 calc(-1 * var(--page-side));
    padding: 0.75rem var(--page-side) 1.25rem calc(var(--page-side) + 10px);
    overflow-x: auto;
    scroll-snap-type: x proximity;
    scrollbar-width: none;
  }

  .trail,
  .goal {
    display: none;
  }
}
</style>
