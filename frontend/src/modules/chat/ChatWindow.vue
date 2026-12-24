<script setup>
// One conversation: who, about which item, all messages, and the text field.
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import MessageComposer from './MessageComposer.vue'
import { addMessages, groupByDay } from './messageGroups'
import PriceTag from '@/components/PriceTag.vue'
import StateBlock from '@/components/StateBlock.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { http } from '@/api/http'
import { useChatStore } from '@/stores/chat'
import { useLiveStore } from '@/stores/live'
import { useSessionStore } from '@/stores/session'

const props = defineProps({ id: { type: Number, required: true } })

const SECONDS_OF_TYPING = 3
const SECONDS_BETWEEN_CHECKS = 10
const NEAR_THE_END = 120 // pixels

const session = useSessionStore()
const live = useLiveStore()
const chat = useChatStore()

const conversation = ref(null)
const messages = ref([])
const hasOlder = ref(false)
const isLoading = ref(true)
const error = ref('')
const isTyping = ref(false)
const isNewBelow = ref(false)
const box = ref(null)
let typingTimer

const groups = computed(() => groupByDay(messages.value))
const isOwn = (message) => message.senderId === session.user.id
const lastOwn = computed(() => messages.value.findLast(isOwn))
const formatTime = (value) => new Date(value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

// ---------------------------------------------------------------- loading

// The user can open another conversation while an answer is on its way. Then the answer comes too late.
const isStillOpen = (id) => id === props.id && box.value !== null

let syncedId = 0 // the server gave us every message up to this one

async function load() {
  const { id } = props
  isLoading.value = true
  error.value = ''
  messages.value = []
  isTyping.value = false
  isNewBelow.value = false
  syncedId = 0
  chat.openId = id
  try {
    const [info, page] = await Promise.all([http.get(`/conversations/${id}`), http.get(`/conversations/${id}/messages`)])
    if (id !== props.id) return
    conversation.value = info
    messages.value = page.items
    hasOlder.value = page.hasMore
    syncedId = page.items.at(-1)?.id ?? 0
    isLoading.value = false
    await scrollDown('instant')
    markAsRead()
  } catch (failure) {
    if (id === props.id) error.value = failure.message
  } finally {
    if (id === props.id) isLoading.value = false
  }
}
watch(() => props.id, load, { immediate: true })

async function loadOlder() {
  const { id } = props
  const heightBefore = box.value.scrollHeight
  try {
    const page = await http.get(`/conversations/${id}/messages`, { params: { before: messages.value[0].id } })
    if (!isStillOpen(id)) return
    messages.value = addMessages(messages.value, page.items)
    hasOlder.value = page.hasMore
    await nextTick()
    box.value.scrollTop += box.value.scrollHeight - heightBefore // the text that the user reads does not jump
  } catch (failure) {
    ElMessage.error(failure.message)
  }
}

// Loads everything that came while the connection was lost
async function loadMissed() {
  if (isLoading.value || error.value) return
  const { id } = props
  let hasMore = true
  while (hasMore) {
    const page = await http.get(`/conversations/${id}/messages`, { params: { after: syncedId || undefined, limit: 100 } })
    if (!isStillOpen(id) || page.items.length === 0) return
    hasMore = syncedId > 0 && page.hasMore
    syncedId = page.items.at(-1).id
    await show(page.items)
  }
}
const loadMissedQuietly = () => loadMissed().catch(() => {}) // the next try comes soon
watch(() => live.isConnected, (isConnected) => isConnected && loadMissedQuietly())
const checkTimer = setInterval(() => !live.isConnected && !document.hidden && loadMissedQuietly(), SECONDS_BETWEEN_CHECKS * 1000)

// ---------------------------------------------------------------- new messages

function scrollDown(behavior = 'smooth') {
  isNewBelow.value = false
  return nextTick(() => box.value?.scrollTo({ top: box.value.scrollHeight, behavior }))
}

// Shows new messages. Somebody who reads old messages stays there and gets a small button.
async function show(added) {
  const isKnown = added.every(({ id }) => messages.value.some((message) => message.id === id))
  if (isKnown) return
  const { scrollHeight, scrollTop, clientHeight } = box.value
  const isAtTheEnd = scrollHeight - scrollTop - clientHeight < NEAR_THE_END
  messages.value = addMessages(messages.value, added)
  if (isAtTheEnd || isOwn(added.at(-1))) await scrollDown()
  else isNewBelow.value = true
  markAsRead()
}

function markAsRead() {
  const hasUnread = messages.value.some((message) => !isOwn(message) && !message.readAt)
  if (!hasUnread || document.hidden) return
  for (const message of messages.value) if (!isOwn(message)) message.readAt ??= new Date().toISOString()
  http.put(`/conversations/${props.id}/read`).catch(() => {})
}

live.on('message', (message) => {
  if (!isStillOpen(message.conversationId)) return
  isTyping.value = false
  show([message])
})
live.on('message.read', ({ conversationId }) => {
  if (conversationId !== props.id) return
  for (const message of messages.value) if (isOwn(message)) message.readAt ??= new Date().toISOString()
})
live.on('typing', ({ conversationId }) => {
  if (conversationId !== props.id) return
  isTyping.value = true
  clearTimeout(typingTimer)
  typingTimer = setTimeout(() => (isTyping.value = false), SECONDS_OF_TYPING * 1000)
})

async function send(content) {
  const { id } = props
  const message = await http.post(`/conversations/${id}/messages`, { content })
  if (isStillOpen(id)) await show([message])
  chat.load()
}

document.addEventListener('visibilitychange', markAsRead)
onBeforeUnmount(() => {
  chat.openId = null
  clearInterval(checkTimer)
  clearTimeout(typingTimer)
  document.removeEventListener('visibilitychange', markAsRead)
})
</script>

<template>
  <div class="frame">
    <StateBlock :loading="isLoading" :error="error" @retry="load">
      <section class="window" :aria-label="`Conversation with ${conversation.other.name}`">
        <header class="top">
          <RouterLink class="top__back" to="/messages" aria-label="Back to all conversations">
            <el-icon :size="22"><ArrowLeft /></el-icon>
          </RouterLink>
          <UserAvatar :name="conversation.other.name" :url="conversation.other.avatarUrl" :size="44" />
          <div class="top__text">
            <h2>
              <RouterLink :to="{ name: 'profile', params: { id: conversation.other.id } }">{{ conversation.other.name }}</RouterLink>
            </h2>
            <RouterLink class="top__item" :to="{ name: 'item', params: { id: conversation.item.id } }">{{ conversation.item.title }}</RouterLink>
          </div>
          <PriceTag :price="conversation.item.price" />
          <img v-if="conversation.item.coverUrl" :src="conversation.item.coverUrl" alt="" width="52" height="52" />
        </header>

        <div ref="box" class="box" role="log" tabindex="0" aria-label="Messages">
          <p class="safety">
            <strong>Trade safely.</strong> Meet at a campus meet-up point, check the item first, and never pay in advance.
          </p>
          <el-button v-if="hasOlder" class="box__older" @click="loadOlder">Show older messages</el-button>
          <p v-if="messages.length === 0" class="box__empty">Say hello to {{ conversation.other.name }}. Ask about the item, or suggest a time to meet.</p>

          <section v-for="group in groups" :key="group.title" class="day">
            <h3>{{ group.title }}</h3>
            <TransitionGroup tag="ol" name="arrive">
              <li v-for="message in group.messages" :key="message.id" class="message" :class="{ 'message--own': isOwn(message) }">
                <p>{{ message.content }}</p>
                <span class="message__time">
                  {{ formatTime(message.createdAt) }}<template v-if="message === lastOwn && message.readAt">, read</template>
                </span>
              </li>
            </TransitionGroup>
          </section>

          <p v-if="isTyping" class="typing" role="status">
            <span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>
            {{ conversation.other.name }} is typing
          </p>
        </div>

        <el-button v-if="isNewBelow" class="window__new" type="primary" @click="scrollDown()">New message below</el-button>

        <MessageComposer
          v-if="conversation.canWrite"
          :key="id"
          :send="send"
          :is-first="messages.length === 0"
          @typing="live.send('typing', { conversationId: id })"
        />
        <p v-else class="closed">{{ conversation.other.name }} cannot receive messages at the moment.</p>
      </section>
    </StateBlock>
  </div>
</template>

<style scoped>
.frame {
  min-height: 0;
}

.window {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.top {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.9rem 1.25rem;
  border-bottom: 1px solid var(--line);
}

.top__back {
  display: none;
  color: var(--ink);
}

.top__text {
  flex: 1;
  min-width: 0;
}

.top h2 {
  font-size: 1.25rem;
}

.top h2 a {
  color: var(--ink);
  text-decoration: none;
}

.top h2 a:hover {
  text-decoration: underline;
  text-decoration-color: var(--gold);
}

.top__item {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.top img {
  width: 52px;
  height: 52px;
  object-fit: cover;
}

.box {
  flex: 1;
  min-height: 0;
  padding: 1.25rem;
  overflow-y: auto;
  background: var(--mist);
}

.safety {
  max-width: 62ch;
  margin: 0 auto 1.25rem;
  padding: 0.75rem 1rem;
  background: var(--sun);
  font-size: 0.95rem;
}

.box__older {
  display: block;
  margin: 0 auto 1rem;
}

.box__empty {
  padding: 2rem 0;
  color: var(--ink-soft);
  text-align: center;
}

.day h3 {
  margin: 1.25rem 0 0.75rem;
  color: var(--ink-soft);
  font-family: var(--font-body);
  font-size: var(--text-small);
  font-weight: 600;
  letter-spacing: 0;
  text-align: center;
}

.day ol {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.message {
  display: grid;
  justify-items: start;
  justify-self: start;
  max-width: min(78%, 560px);
  transform-origin: bottom left;
}

.message p {
  padding: 0.65rem 0.95rem;
  border-radius: 14px 14px 14px 3px;
  background: var(--paper);
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.message__time {
  margin-top: 0.15rem;
  color: var(--ink-soft);
  font-size: 0.8rem;
}

.message--own {
  justify-items: end;
  justify-self: end;
  transform-origin: bottom right;
}

.message--own p {
  border-radius: 14px 14px 3px 14px;
  background: var(--lake);
  color: var(--paper);
}

.arrive-enter-active {
  transition:
    transform var(--calm) var(--spring),
    opacity var(--quick);
}

.arrive-enter-from {
  opacity: 0;
  transform: scale(0.6);
}

.typing {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 0.9rem;
  color: var(--ink-soft);
  font-size: var(--text-small);
}

/* Three gold coins jump while the other person writes */
.typing span {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--gold);
}

.typing span:last-of-type {
  margin-right: 5px;
}

@media (prefers-reduced-motion: no-preference) {
  .typing span {
    animation: jump 0.9s ease-in-out infinite;
  }

  .typing span:nth-of-type(2) {
    animation-delay: 0.12s;
  }

  .typing span:nth-of-type(3) {
    animation-delay: 0.24s;
  }

  @keyframes jump {
    30% {
      transform: translateY(-7px);
    }
    60% {
      transform: none;
    }
  }
}

.window__new {
  position: absolute;
  bottom: 6rem;
  left: 50%;
  transform: translateX(-50%);
}

.closed {
  padding: 1.25rem;
  border-top: 1px solid var(--line);
  color: var(--ink-soft);
}

@media (max-width: 860px) {
  .top__back {
    display: grid;
  }

  .top img {
    display: none;
  }

  .message {
    max-width: 88%;
  }
}
</style>
