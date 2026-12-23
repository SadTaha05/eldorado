<script setup>
// A number that counts up to its value, so changes are easy to see
import { onBeforeUnmount, ref, watch } from 'vue'
import { play } from '@/utils/motion'

const props = defineProps({
  value: { type: Number, required: true },
  format: { type: Function, default: (number) => number.toLocaleString('en-US') },
})

const shown = ref(0)
let stop = () => {}

watch(
  () => props.value,
  (value) => {
    stop()
    const start = shown.value
    stop = play({ duration: 900, onStep: (part) => (shown.value = Math.round(start + (value - start) * part)) })
  },
  { immediate: true },
)
onBeforeUnmount(() => stop())
</script>

<template>
  <span>
    <span aria-hidden="true">{{ format(shown) }}</span>
    <span class="visually-hidden">{{ format(value) }}</span>
  </span>
</template>
