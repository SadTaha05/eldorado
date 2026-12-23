// Knows the newest notifications. It asks the server every 20 seconds while the page is visible. 

import { ref, watch } from 'vue' 

import { defineStore } from 'pinia' 

import { http } from '@/api/http' 

import { useSessionStore } from '@/stores/session' 

 

const SECONDS_BETWEEN_CHECKS = 20 

const NEWEST = 5 

 

export const useNotificationsStore = defineStore('notifications', () => { 

  const session = useSessionStore() 

  const newest = ref([]) 

  const unreadCount = ref(0) 

 

  async function load() { 

    if (!session.isLoggedIn) return 

    const answer = await http.get('/notifications', { params: { pageSize: NEWEST } }) 

    newest.value = answer.items 

    unreadCount.value = answer.unreadCount 

  } 

 

  // A failed check is not important. The next one comes soon. 

  const check = () => load().catch(() => {}) 

 

  // Start after a login, forget everything after a logout 

  watch( 

    () => session.user?.id, 

    () => { 

      newest.value = [] 

      unreadCount.value = 0 

      check() 

    }, 

    { immediate: true }, 

  ) 

  setInterval(() => !document.hidden && check(), SECONDS_BETWEEN_CHECKS * 1000) 

  document.addEventListener('visibilitychange', () => !document.hidden && check()) 

 

  async function markAsRead(notification) { 

    if (notification.isRead) return 

    await http.put(`/notifications/${notification.id}/read`) 

    await check() 

  } 

 

  async function markAllAsRead() { 

    await http.put('/notifications/read-all') 

    await check() 

  } 

 

  async function remove(notification) { 

    await http.delete(`/notifications/${notification.id}`) 

    await check() 

  } 

 

  return { newest, unreadCount, load, markAsRead, markAllAsRead, remove }
}) 