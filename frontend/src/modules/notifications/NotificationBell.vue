<script setup>
// The bell in the header with the number of unread notifications.
// When a new one arrives, the bell rings and a short message shows the text.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Bell } from '@element-plus/icons-vue'
import LiveMessage from './LiveMessage.vue'
import { useOpenNotification } from './useOpenNotification'
import { useLiveStore } from '@/stores/live'
import { useNotificationsStore } from '@/stores/notifications'
import { formatRelative } from '@/utils/format'

const store = useNotificationsStore()
const openNotification = useOpenNotification()
const router = useRouter()
const isOpen = ref(false)

const SECONDS_ON_SCREEN = 7
const arrived = ref(null)
const rings = ref(0) // a new number starts the animation again
let timer

useLiveStore().on('notification', (notification) => {
  rings.value += 1
  arrived.value = notification
  clearTimeout(timer)
  timer = setTimeout(() => (arrived.value = null), SECONDS_ON_SCREEN * 1000)
})

async function openArrived() {
  const { linkPath } = arrived.value
  arrived.value = null
  if (linkPath) await router.push(linkPath)
}

async function open(notification) {
  isOpen.value = false
  await openNotification(notification)
}
</script>

<template>
  <el-popover v-model:visible="isOpen" trigger="click" placement="bottom-end" width="min(360px, 92vw)">
    <template #reference>
      <button type="button" class="bell" :aria-label="`Notifications, ${store.unreadCount} unread`">
        <el-icon :key="rings" :size="24" :class="{ bell__icon: rings }"><Bell /></el-icon>
        <span v-if="store.unreadCount" class="bell__count">{{ store.unreadCount > 99 ? '99+' : store.unreadCount }}</span>
      </button>
    </template>

    <p v-if="store.newest.length === 0" class="muted">No notifications yet.</p>
    <ul v-else class="list">
      <li v-for="notification in store.newest" :key="notification.id">
        <button type="button" class="entry" :class="{ 'entry--unread': !notification.isRead }" @click="open(notification)">
          {{ notification.content }}
          <span class="muted">{{ formatRelative(notification.createdAt) }}</span>
        </button>
      </li>
    </ul>
    <div class="footer">
      <RouterLink to="/notifications" @click="isOpen = false">See all</RouterLink>
      <el-button v-if="store.unreadCount" link type="primary" @click="store.markAllAsRead">Mark all as read</el-button>
    </div>
  </el-popover>

  <LiveMessage :notification="arrived" @open="openArrived" @close="arrived = null" />
</template>

<style scoped>
.bell {
  position: relative;
  display: grid;
  padding: 0.5rem;
  border: 0;
  background: none;
  color: var(--paper);
  cursor: pointer;
}

.bell__count {
  position: absolute;
  top: 0;
  right: 0;
  min-width: 20px;
  padding: 0 5px;
  border-radius: 10px;
  background: var(--gold);
  color: var(--ink);
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
}

@media (prefers-reduced-motion: no-preference) {
  .bell__icon {
    animation: ring-bell 1s ease-in-out;
    transform-origin: 50% 10%;
  }

  @keyframes ring-bell {
    15% {
      transform: rotate(22deg);
    }
    35% {
      transform: rotate(-18deg);
    }
    55% {
      transform: rotate(12deg);
    }
    75% {
      transform: rotate(-7deg);
    }
  }
}

.list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.entry {
  display: grid;
  width: 100%;
  gap: 0.15rem;
  padding: 0.75rem;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: none;
  color: var(--ink);
  font-size: 0.95rem;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;
  overflow-wrap: anywhere;
}

.entry:hover {
  background: var(--mist);
}

.entry--unread {
  box-shadow: inset 4px 0 0 var(--gold);
  font-weight: 600;
}

.entry .muted {
  font-size: var(--text-small);
  font-weight: 400;
}

.footer {
  display: flex;
  justify-content: space-between;
  padding-top: 0.75rem;
}
</style>
