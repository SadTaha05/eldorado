<script setup> 

// All notifications, the newest first. 

import { watch } from 'vue' 

import { ElMessage } from 'element-plus' 

import { useOpenNotification } from './useOpenNotification' 

import ListPages from '@/components/ListPages.vue' 

import StateBlock from '@/components/StateBlock.vue' 

import { useNotificationsStore } from '@/stores/notifications' 

import { formatRelative } from '@/utils/format' 

import { usePagedList } from '@/utils/usePagedList' 

 

const store = useNotificationsStore() 

const openNotification = useOpenNotification() 

const { page, result, isLoading, error, load } = usePagedList('/notifications') 

 

// The bell found something new, or something was read there 

watch(() => store.unreadCount, load) 

 

async function run(request) { 

  try { 

    await request() 

    await load() 

  } catch (failure) { 

    ElMessage.error(failure.message) 

  } 

} 

</script> 

 

<template> 

  <div class="page notifications"> 

    <header class="top"> 

      <h1>Notifications</h1> 

      <el-button v-if="store.unreadCount" @click="run(store.markAllAsRead)">Mark all as read</el-button> 

    </header> 

 

    <StateBlock 

      :loading="isLoading && result.items.length === 0" 

      :error="error" 

      :empty="result.items.length === 0" 

      empty-title="No notifications yet" 

      empty-text="You find news about your orders, your items and your account here." 

      @retry="load" 

    > 

      <article v-for="notification in result.items" :key="notification.id" class="entry" :class="{ 'entry--unread': !notification.isRead }"> 

        <button type="button" class="entry__text" @click="openNotification(notification)"> 

          {{ notification.content }} 

          <span class="muted">{{ formatRelative(notification.createdAt) }}</span> 

        </button> 

        <el-button text @click="run(() => store.remove(notification))">Delete</el-button> 

      </article> 

      <ListPages v-model:page="page" :total="result.total" :page-size="result.pageSize" /> 

    </StateBlock> 

  </div> 

</template> 

 

<style scoped> 

.notifications { 

  max-width: 840px; 

} 

 

.top { 

  display: flex; 

  flex-wrap: wrap; 

  align-items: center; 

  justify-content: space-between; 

  gap: 1rem; 

  margin-bottom: 1.5rem; 

} 

 

.entry { 

  display: flex; 

  align-items: center; 

  gap: 0.5rem; 

  border-bottom: 1px solid var(--line); 

} 

 

.entry--unread { 

  box-shadow: inset 4px 0 0 var(--gold); 

} 

 

.entry__text { 

  display: grid; 

  flex: 1; 

  gap: 0.2rem; 

  min-width: 0; 

  padding: 1rem; 

  border: 0; 

  background: none; 

  color: var(--ink); 

  font-size: 1rem; 

  line-height: 1.45; 

  text-align: left; 

  cursor: pointer; 

  overflow-wrap: anywhere; 

} 

 

.entry__text:hover { 

  background: var(--mist); 

} 

 

.entry--unread .entry__text { 

  font-weight: 600; 

} 

 

.entry__text .muted { 

  font-size: var(--text-small); 

  font-weight: 400; 

} 

</style> 