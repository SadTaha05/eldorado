<script>
// The contour lines of the map, one entry for each line
import drawing from '@/assets/contours.svg?raw'

const lines = [...drawing.matchAll(/<path d="([^"]+)" stroke-width="([\d.]+)"/g)].flatMap(([, path, width]) =>
  path.match(/M[^M]+/g).map((d) => ({ d, width })),
)
</script>

<script setup>
// Dark water with the lines of a treasure map. The pointer is a lantern: near it the lines shine in gold.
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  // The lines draw themselves when the surface appears
  draw: { type: Boolean, default: false },
  // Where the lantern stands when nobody moves it, in percent: [left, top]
  lantern: { type: Array, default: () => [80, 30] },
})

const surface = ref(null)
let position = { x: 0, y: 0 }
let target = { x: 0, y: 0 }
let frame = 0

function light({ x, y }) {
  position = { x, y }
  surface.value?.style.setProperty('--x', `${x}px`)
  surface.value?.style.setProperty('--y', `${y}px`)
}

// The light follows the pointer a little late, like a lantern in a hand
function follow() {
  const x = position.x + (target.x - position.x) * 0.14
  const y = position.y + (target.y - position.y) * 0.14
  light({ x, y })
  frame = Math.hypot(target.x - x, target.y - y) > 0.5 ? requestAnimationFrame(follow) : 0
}

function moveTo(x, y) {
  target = { x, y }
  if (!frame) frame = requestAnimationFrame(follow)
}

function onMove(event) {
  const box = surface.value.getBoundingClientRect()
  moveTo(event.clientX - box.left, event.clientY - box.top)
}

function goHome() {
  const { offsetWidth, offsetHeight } = surface.value
  moveTo((offsetWidth * props.lantern[0]) / 100, (offsetHeight * props.lantern[1]) / 100)
}

onMounted(() => {
  goHome()
  light(target)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

defineExpose({ moveTo, goHome, surface })
</script>

<template>
  <div ref="surface" class="surface" :class="{ 'surface--draw': draw }" @pointermove="onMove" @pointerleave="goHome">
    <div class="surface__lines" aria-hidden="true">
      <svg viewBox="0 0 1440 620" preserveAspectRatio="xMidYMid slice">
        <path v-for="(line, index) in lines" :key="index" :d="line.d" :stroke-width="line.width" pathLength="1" :style="{ '--late': index % 9 }" />
      </svg>
    </div>
    <div class="surface__lines surface__lines--gold" aria-hidden="true">
      <svg viewBox="0 0 1440 620" preserveAspectRatio="xMidYMid slice">
        <path v-for="(line, index) in lines" :key="index" :d="line.d" :stroke-width="Number(line.width) + 0.6" pathLength="1" :style="{ '--late': index % 9 }" />
      </svg>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.surface {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--lake);
  color: var(--paper);
}

.surface__lines {
  position: absolute;
  z-index: -1;
  inset: 0;
  pointer-events: none;
}

.surface__lines svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: none;
  stroke: #37767d;
}

/* The same lines in gold. The mask shows only the part around the lantern. */
.surface__lines--gold {
  background: radial-gradient(circle at var(--x, 80%) var(--y, 30%), rgb(242 183 5 / 0.24), transparent min(260px, 48vw));
  mask-image: radial-gradient(circle at var(--x, 80%) var(--y, 30%), #000 30px, rgb(0 0 0 / 0.55) min(130px, 22vw), transparent min(300px, 52vw));
}

.surface__lines--gold svg {
  stroke: var(--gold);
}

@media (prefers-reduced-motion: no-preference) {
  .surface--draw path {
    animation: draw-line 2.2s var(--settle) calc(var(--late) * 70ms) backwards;
    stroke-dasharray: 1;
  }

  @keyframes draw-line {
    from {
      stroke-dashoffset: 1;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
}
</style>
