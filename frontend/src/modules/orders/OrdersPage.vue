<script setup> 

// All own orders: what I want to buy, and what others want to buy from me. 

import { useRoute, useRouter } from 'vue-router' 

import OrderRow from './components/OrderRow.vue' 

import ListPages from '@/components/ListPages.vue' 

import StateBlock from '@/components/StateBlock.vue' 

import { ORDER_STATUS } from './orderTexts' 

import { usePagedList } from '@/utils/usePagedList' 

 

const route = useRoute() 

const router = useRouter() 

const { filter, page, result, isLoading, error, load, search } = usePagedList('/orders', { 

  side: route.query.side === 'selling' ? 'selling' : 'buying', 

  status: '', 

}) 

 

// The side is part of the address, so the Back button returns to the same list 

function changeSide(side) { 

  router.replace({ query: { side } }) 

  search() 

} 

</script> 

 

<template> 

  <div class="page orders"> 

    <h1>My orders</h1> 

 

    <div class="orders__filters"> 

      <el-radio-group v-model="filter.side" aria-label="Side" @change="changeSide"> 

        <el-radio-button value="buying">I buy</el-radio-button> 

        <el-radio-button value="selling">I sell</el-radio-button> 

      </el-radio-group> 

      <el-select v-model="filter.status" :empty-values="[null]" :value-on-clear="null" aria-label="Status" @change="search"> 

        <el-option label="Every status" value="" /> 

        <el-option v-for="(status, value) in ORDER_STATUS" :key="value" :label="status.label" :value="value" /> 

      </el-select> 

    </div> 

 

    <StateBlock 

      :loading="isLoading" 

      :error="error" 

      :empty="result.items.length === 0" 

      empty-title="No orders here" 

      :empty-text=" 

        filter.side === 'buying' ? 'Open an item and press &quot;Request to buy&quot;.' : 'Requests for your items appear in this list.' 

      " 

      @retry="load" 

    > 

      <OrderRow v-for="order in result.items" :key="order.id" :order="order" :side="filter.side" /> 

      <ListPages v-model:page="page" :total="result.total" :page-size="result.pageSize" /> 

    </StateBlock> 

  </div> 

</template> 

 

<style scoped> 

.orders { 

  max-width: 960px; 

} 

 

.orders__filters { 

  display: flex; 

  flex-wrap: wrap; 

  justify-content: space-between; 

  gap: 0.75rem; 

  margin: 1.5rem 0; 

} 

 

.orders__filters .el-select { 

  width: 220px; 

} 

</style> 