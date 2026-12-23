// A click on a notification marks it as read and opens the page that it is about. 

import { useRouter } from 'vue-router' 

import { useNotificationsStore } from '@/stores/notifications' 

 

export function useOpenNotification() { 

  const router = useRouter() 

  const store = useNotificationsStore() 

 

  return async (notification) => { 

    store.markAsRead(notification).catch(() => {}) 

    if (notification.linkPath) await router.push(notification.linkPath) 

  } 

} 