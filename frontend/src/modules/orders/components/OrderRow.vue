<script setup> 

// One order in a list 

import { computed } from 'vue' 

import { ORDER_STATUS } from '../orderTexts' 

import { formatDateTime, formatPrice } from '@/utils/format' 

 

const props = defineProps({ 

  order: { type: Object, required: true }, 

  side: { type: String, required: true }, // buying, selling or admin 

}) 

 

const people = computed(() => { 

  const { buyer, seller } = props.order 

  if (props.side === 'buying') return `Seller: ${seller.name}` 

  if (props.side === 'selling') return `Buyer: ${buyer.name}` 

  return `${seller.name} sells to ${buyer.name}` 

}) 

</script> 

 

<template> 

  <article class="row"> 

    <img v-if="order.item.coverUrl" :src="order.item.coverUrl" alt="" width="88" height="88" /> 

    <span v-else class="row__empty" /> 

    <div class="row__text"> 

      <h2> 

        <!-- The link covers the whole row --> 

        <RouterLink :to="{ name: 'order', params: { id: order.id } }">{{ order.item.title }}</RouterLink> 

      </h2> 

      <p>{{ formatPrice(order.offerPrice) }}, {{ people }}</p> 

      <p class="muted">{{ order.meetupPoint.name }}, {{ formatDateTime(order.meetAt) }}</p> 

    </div> 

    <el-tag :type="ORDER_STATUS[order.status].type" disable-transitions>{{ ORDER_STATUS[order.status].label }}</el-tag> 

  </article> 

</template> 

 

<style scoped> 

.row { 

  position: relative; 

  display: flex; 

  align-items: center; 

  gap: 1.25rem; 

  padding: 1rem 0; 

  border-bottom: 1px solid var(--line); 

} 

 

.row:hover { 

  background: var(--mist); 

} 

 

.row img, 

.row__empty { 

  flex: none; 

  width: 88px; 

  height: 88px; 

  background: var(--mist); 

  object-fit: cover; 

} 

 

.row__text { 

  display: grid; 

  flex: 1; 

  gap: 0.2rem; 

  min-width: 0; 

} 

 

.row h2 { 

  font-size: 1.15rem; 

  overflow-wrap: anywhere; 

} 

 

.row a::after { 

  position: absolute; 

  inset: 0; 

  content: ''; 

} 

 

@media (max-width: 520px) { 

  .row { 

    flex-wrap: wrap; 

    gap: 0.6rem 1rem; 

  } 

 

  .row img, 

  .row__empty { 

    width: 72px; 

    height: 72px; 

  } 

} 

</style>