<script setup> 

// The main button of the item page, for everybody who could buy this item 

import { computed, ref } from 'vue' 

import { useRoute, useRouter } from 'vue-router' 

import { ElMessage } from 'element-plus' 

import OrderDialog from './OrderDialog.vue' 

import { useSessionStore } from '@/stores/session' 

 

const props = defineProps({ item: { type: Object, required: true } }) 

 

const session = useSessionStore() 

const router = useRouter() 

const route = useRoute() 

const isOpen = ref(false) 

const isVisible = computed(() => props.item.status === 'ON_SALE' && !props.item.isOwner && !session.isAdmin) 

 

function open() { 

  if (!session.isLoggedIn) return router.push({ name: 'login', query: { redirect: route.fullPath } }) 

  if (!session.canTrade) return ElMessage.warning('You can buy after an admin approves your account.') 

  isOpen.value = true 

} 

</script> 

 

<template> 

  <template v-if="isVisible"> 

    <el-button class="button-gold" size="large" @click="open">Request to buy</el-button> 

    <OrderDialog v-model="isOpen" :item="item" @saved="(order) => router.push({ name: 'order', params: { id: order.id } })" /> 

  </template> 

</template> 