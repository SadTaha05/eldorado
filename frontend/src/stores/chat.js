// Knows all conversations of the user and the number of unread messages.
import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { http } from '@/api/http'
import { useLiveNoteStore } from '@/stores/liveNote'
import { useLiveStore } from '@/stores/live'
import { useSessionStore } from '@/stores/session'


const SECONDS_BETWEEN_CHECKS = 20
const NOTE_LENGTH = 120


export const useChatStore = defineStore('chat', () => {
  const session = useSessionStore()
  const live = useLiveStore()
  const liveNote = useLiveNoteStore()


  const conversations = ref([])
  const unreadCount = ref(0)
  const isLoading = ref(true)
  const error = ref('')
  const openId = ref(null) // the conversation that is on the screen now


  async function load() {
    if (!session.canTrade) return
    try {
      const answer = await http.get('/conversations')
      conversations.value = answer.items
      unreadCount.value = answer.unreadCount
      error.value = ''
    } catch (failure) {
      error.value = failure.message
    } finally {
      isLoading.value = false
    }
  }


  live.on('message', ({ conversationId, senderId, senderName, content }) => {
    load()
    if (senderId === session.user?.id || conversationId === openId.value) return
    const text = content.length > NOTE_LENGTH ? `${content.slice(0, NOTE_LENGTH)}…` : content
    liveNote.show({ content: `${senderName}: ${text}`, linkPath: `/messages/${conversationId}` })
  })
  live.on('message.seen', load) // read in another tab


  // Start after a login, forget everything after a logout
  watch(
    () => session.user?.id,
    () => {
      conversations.value = []
      unreadCount.value = 0
      isLoading.value = true
      load()
    },
    { immediate: true },
  )
  // After a lost connection we may have missed something
  watch(() => live.isConnected, (isConnected) => isConnected && load())
  setInterval(() => !document.hidden && !live.isConnected && load(), SECONDS_BETWEEN_CHECKS * 1000)


  return { conversations, unreadCount, isLoading, error, openId, load }
})
