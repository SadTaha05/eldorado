<script setup>
// All conversations on the left, the open one on the right. A phone shows only one of them.
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import ChatWindow from './ChatWindow.vue'
import ConversationList from './ConversationList.vue'
import StateBlock from '@/components/StateBlock.vue'
import { useChatStore } from '@/stores/chat'

const route = useRoute()
const chat = useChatStore()
const openId = computed(() => (route.name === 'messages' && route.params.id ? Number(route.params.id) : null))

onMounted(chat.load)
</script>

<template>
  <div class="messages" :class="{ 'messages--open': openId }">
    <aside class="messages__list">
      <h1>Messages</h1>
      <StateBlock
        :loading="chat.isLoading"
        :error="chat.error"
        :empty="chat.conversations.length === 0"
        empty-title="No messages yet"
        empty-text="Open an item and press “Message seller”."
        @retry="chat.load"
      >
        <template #empty-action><RouterLink to="/items">Look at the items</RouterLink></template>
        <ConversationList :conversations="chat.conversations" />
      </StateBlock>
    </aside>

    <ChatWindow v-if="openId" :id="openId" class="messages__window" />
    <p v-else class="messages__choose">Choose a conversation on the left.</p>
  </div>
</template>

<style scoped>
.messages {
  display: grid;
  grid-template-columns: minmax(300px, 380px) minmax(0, 1fr);
  max-width: calc(var(--page-width) + 2 * var(--page-side));
  height: max(520px, calc(100svh - 72px));
  margin: 0 auto;
}

.messages__list {
  min-height: 0;
  overflow-y: auto;
  border-right: 1px solid var(--line);
  border-left: 1px solid var(--line);
}

.messages h1 {
  padding: 1.5rem 1.25rem 1rem;
  font-size: 2rem;
}

.messages__window {
  border-right: 1px solid var(--line);
}

.messages__choose {
  display: grid;
  background: var(--mist);
  color: var(--ink-soft);
  place-items: center;
}

@media (max-width: 860px) {
  .messages {
    grid-template-columns: minmax(0, 1fr);
    height: max(440px, calc(100svh - 122px));
  }

  .messages__choose,
  .messages--open .messages__list {
    display: none;
  }
}
</style>
