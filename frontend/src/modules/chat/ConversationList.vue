<script setup>
// The left side of the messages page: all conversations, the newest first
import UserAvatar from '@/components/UserAvatar.vue'
import { formatRelative } from '@/utils/format'


defineProps({ conversations: { type: Array, required: true } })
</script>


<template>
  <TransitionGroup tag="ul" name="list" class="list">
    <li v-for="chat in conversations" :key="chat.id">
      <RouterLink :to="{ name: 'messages', params: { id: chat.id } }" class="chat" :class="{ 'chat--unread': chat.unreadCount }">
        <UserAvatar :name="chat.other.name" :url="chat.other.avatarUrl" :size="48" />
        <span class="chat__text">
          <strong>{{ chat.other.name }}</strong>
          <span class="chat__item">{{ chat.item.title }}</span>
          <span class="chat__last">{{ chat.lastMessage.isOwn ? 'You: ' : '' }}{{ chat.lastMessage.content }}</span>
        </span>
        <span class="chat__side">
          <time>{{ formatRelative(chat.lastMessage.createdAt) }}</time>
          <span v-if="chat.unreadCount" class="chat__count" :aria-label="`${chat.unreadCount} unread`">{{ chat.unreadCount }}</span>
        </span>
      </RouterLink>
    </li>
  </TransitionGroup>
</template>


<style scoped>
.list {
  position: relative;
  margin: 0;
  padding: 0;
  list-style: none;
}


/* A conversation with a new message moves to the top */
.list-move {
  transition: transform var(--calm) var(--settle);
}


.chat {
  display: flex;
  gap: 0.9rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--line);
  color: var(--ink);
  text-decoration: none;
  transition: background var(--quick);
}


.chat:hover {
  background: var(--mist);
}


.chat.router-link-active {
  background: var(--sun);
}


.chat:focus-visible {
  outline-offset: -3px;
}


.chat__text {
  display: grid;
  flex: 1;
  min-width: 0;
  line-height: 1.4;
}


.chat__item,
.chat__last {
  overflow: hidden;
  font-size: 0.95rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}


.chat__item {
  color: var(--ink-soft);
}


.router-link-active .chat__item {
  color: var(--ink);
}


.chat--unread .chat__last {
  font-weight: 700;
}


.chat__side {
  display: grid;
  flex: none;
  align-content: start;
  justify-items: end;
  gap: 0.35rem;
  font-size: var(--text-small);
}


.chat__count {
  min-width: 22px;
  padding: 0 6px;
  border-radius: 11px;
  background: var(--lake);
  color: var(--paper);
  font-weight: 700;
  line-height: 22px;
  text-align: center;
}
</style>
