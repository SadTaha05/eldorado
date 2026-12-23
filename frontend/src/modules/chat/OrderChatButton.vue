<script setup>
// Buyer and seller can write to each other directly from the order page
import { computed } from 'vue'
import { useStartChat } from './useStartChat'


const props = defineProps({ order: { type: Object, required: true } })
const { isStarting, startChat } = useStartChat()


const otherName = computed(() => (props.order.role === 'buyer' ? props.order.seller.name : props.order.buyer.name))
</script>


<template>
  <p v-if="order.role !== 'admin'">
    Something to discuss?
    <el-button :loading="isStarting" @click="startChat({ orderId: order.id })">Write to {{ otherName }}</el-button>
  </p>
</template>


<style scoped>
p {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}
</style>
