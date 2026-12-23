<script setup> 

// Admins find here the trades with a problem. They decide on the page of the order. 

import OrderRow from './components/OrderRow.vue' 

import ListPages from '@/components/ListPages.vue' 

import StateBlock from '@/components/StateBlock.vue' 

import { ORDER_STATUS } from './orderTexts' 

import { usePagedList } from '@/utils/usePagedList' 

 

const { filter, page, result, isLoading, error, load, search } = usePagedList('/admin/orders', { status: 'DISPUTED' }) 

</script> 

 

<template> 

  <header class="top"> 

    <h1>Trades</h1> 

    <p class="muted">{{ result.disputeCount ?? 0 }} with a problem</p> 

  </header> 

 

  <el-select v-model="filter.status" class="filter" :empty-values="[null]" :value-on-clear="null" aria-label="Status" @change="search"> 

    <el-option v-for="(status, value) in ORDER_STATUS" :key="value" :label="status.label" :value="value" /> 

    <el-option label="Every status" value="" /> 

  </el-select> 

 

  <StateBlock 

    :loading="isLoading" 

    :error="error" 

    :empty="result.items.length === 0" 

    :empty-title="filter.status === 'DISPUTED' ? 'No problems to solve' : 'No trades in this list'" 

    :empty-text="filter.status === 'DISPUTED' ? 'All buyers and sellers agree.' : 'Choose another status.'" 

    @retry="load" 

  > 

    <OrderRow v-for="order in result.items" :key="order.id" :order="order" side="admin" /> 

    <ListPages v-model:page="page" :total="result.total" :page-size="result.pageSize" /> 

  </StateBlock> 

</template> 

 

<style scoped> 

.top { 

  display: flex; 

  flex-wrap: wrap; 

  align-items: baseline; 

  gap: 0.5rem 1.25rem; 

} 

 

.filter { 

  width: 240px; 

  margin: 1.5rem 0; 

} 

</style>