<script setup>
// Shows everything that the modules registered for one place. See utils/slots.js
import { useAttrs } from 'vue'
import { componentsForSlot } from '@/utils/slots'

defineOptions({ inheritAttrs: false })
const props = defineProps({ name: { type: String, required: true } })
const attrs = useAttrs()
const parts = componentsForSlot(props.name)

// Each part gets only the values that it declares in defineProps
const valuesFor = (part) => Object.fromEntries(Object.entries(attrs).filter(([key]) => key in (part.props ?? {})))
</script>

<template>
  <component :is="part" v-for="(part, index) in parts" :key="index" v-bind="valuesFor(part)" />
</template>
