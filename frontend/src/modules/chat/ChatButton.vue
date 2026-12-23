<script setup>
// The speech bubble in the header with the number of unread messages
import { ChatDotRound } from '@element-plus/icons-vue'
import { useChatStore } from '@/stores/chat'
import { useSessionStore } from '@/stores/session'


const session = useSessionStore()
const chat = useChatStore()
</script>


<template>
  <RouterLink v-if="session.canTrade" to="/messages" class="button" :aria-label="`Messages, ${chat.unreadCount} unread`">
    <el-icon :size="24"><ChatDotRound /></el-icon>
    <Transition name="pop">
      <span v-if="chat.unreadCount" :key="chat.unreadCount" class="button__count">{{ chat.unreadCount > 99 ? '99+' : chat.unreadCount }}</span>
    </Transition>
  </RouterLink>
</template>


<style scoped>
.button {
  position: relative;
  display: grid;
  padding: 0.5rem;
  color: var(--paper);
}


.button__count {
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


.pop-enter-active {
  transition: transform var(--calm) var(--spring);
}


.pop-enter-from {
  transform: scale(0);
}
</style>
