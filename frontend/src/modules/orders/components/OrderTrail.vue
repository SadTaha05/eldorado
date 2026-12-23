<script setup> 

// The way of a trade as a path on a map. The gold mark is the goal. 

import { computed } from 'vue' 

 

const props = defineProps({ status: { type: String, required: true } }) 

 

const PLACES = [ 

  { status: 'PENDING', label: 'Requested' }, 

  { status: 'ACCEPTED', label: 'Accepted' }, 

  { status: 'HANDED_OVER', label: 'Handed over' }, 

  { status: 'COMPLETED', label: 'Complete' }, 

] 

// A problem is reported after the hand-over, so the path stops at the same place 

const position = computed(() => PLACES.findIndex(({ status }) => status === (props.status === 'DISPUTED' ? 'HANDED_OVER' : props.status))) 

</script> 

 

<template> 

  <!-- A rejected or cancelled order has left the path --> 

  <ol v-if="position >= 0" class="trail" aria-label="Progress"> 

    <li 

      v-for="(place, index) in PLACES" 

      :key="place.status" 

      :class="{ done: index <= position }" 

      :aria-current="index === position ? 'step' : undefined" 

    > 

      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"> 

        <path v-if="index === PLACES.length - 1" d="M6 6l16 16M22 6L6 22" stroke="currentColor" stroke-width="6" /> 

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

  background: var(--paper); 

  color: #b9c8c8; 

} 

 

/* The dotted path from the place before */ 

.trail li + li::before { 

  position: absolute; 

  top: 12px; 

  right: 50%; 

  width: 100%; 

  border-top: 4px dotted #b9c8c8; 

  content: ''; 

} 

 

.trail .done { 

  color: var(--ink); 

  font-weight: 700; 

} 

 

.trail .done svg { 

  color: var(--gold); 

} 

 

.trail li.done + li.done::before { 

  border-color: var(--gold); 

} 

 

@media (max-width: 520px) { 

  .trail li { 

    font-size: var(--text-small); 

  } 

} 

</style> 