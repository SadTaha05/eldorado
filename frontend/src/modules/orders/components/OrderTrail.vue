<script setup>
// The way of a trade as a path on a map. The gold mark is the goal.
import { computed, ref, watch } from 'vue'
import { throwCoins } from '@/utils/motion'

const props = defineProps({ status: { type: String, required: true } })

const PLACES = [
  { status: 'PENDING', label: 'Requested' },
  { status: 'ACCEPTED', label: 'Accepted' },
  { status: 'HANDED_OVER', label: 'Handed over' },
  { status: 'COMPLETED', label: 'Complete' },
]
// A problem is reported after the hand-over, so the path stops at the same place
const position = computed(() => PLACES.findIndex(({ status }) => status === (props.status === 'DISPUTED' ? 'HANDED_OVER' : props.status)))

const trail = ref(null)
const TIME_TO_THE_GOAL = 800
watch(
  () => props.status,
  (status) => {
    if (status === 'COMPLETED') setTimeout(() => throwCoins(trail.value?.querySelector('li:last-child svg')), TIME_TO_THE_GOAL)
  },
)
</script>

<template>
  <!-- A rejected or cancelled order has left the path -->
  <ol v-if="position >= 0" ref="trail" class="trail" aria-label="Progress">
    <li
      v-for="(place, index) in PLACES"
      :key="place.status"
      :class="{ done: index <= position, now: index === position && position < PLACES.length - 1 }"
      :aria-current="index === position ? 'step' : undefined"
    >
      <svg width="36" height="36" viewBox="0 0 28 28" aria-hidden="true">
        <path v-if="index === PLACES.length - 1" d="M6 6l16 16M22 6L6 22" stroke="currentColor" stroke-width="6" stroke-linecap="round" />
        <circle v-else cx="14" cy="14" r="8" fill="currentColor" />
      </svg>
      {{ place.label }}
    </li>
  </ol>
</template>

<style scoped>
.trail {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: 0;
  padding: 0;
  list-style: none;
}

.trail li {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 0.35rem;
  color: var(--ink-soft);
  text-align: center;
}

.trail svg {
  z-index: 1;
  border-radius: 50%;
  background: var(--paper);
  color: var(--line-strong);
  transition:
    color 200ms 620ms,
    transform var(--calm) var(--spring) 620ms;
}

/* The dotted path from the place before. The gold path lies on the grey one and grows. */
.trail li + li::before,
.trail li + li::after {
  position: absolute;
  top: 15px;
  right: 50%;
  width: 100%;
  border-top: 6px dotted var(--line-strong);
  content: '';
}

.trail li + li::after {
  border-color: var(--gold);
  clip-path: inset(-6px 100% -6px 0);
  transition: clip-path 700ms ease-in-out;
}

.trail li.done + li.done::after {
  clip-path: inset(-6px 0 -6px 0);
}

.trail .done {
  color: var(--ink);
  font-weight: 700;
}

.trail .done svg {
  color: var(--gold);
}

.trail .now svg {
  transform: scale(1.25);
}

@media (prefers-reduced-motion: no-preference) {
  .trail .now svg {
    animation: here 2.4s ease-out 1s infinite;
  }

  @keyframes here {
    0% {
      box-shadow: 0 0 0 0 rgb(242 183 5 / 0.6);
    }
    60%,
    100% {
      box-shadow: 0 0 0 13px rgb(242 183 5 / 0);
    }
  }
}

@media (max-width: 520px) {
  .trail li {
    font-size: var(--text-small);
  }
}
</style>
