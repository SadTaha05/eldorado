// The live connection to the server (Socket.IO). It starts after the login and ends with the logout.
// The server speaks here, for example when a notification or a chat message arrives.
import { getCurrentScope, onScopeDispose, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { io } from 'socket.io-client'
import { tokenStorage } from '@/api/http'
import { useSessionStore } from '@/stores/session'

const SECONDS_BEFORE_CHECK = 1.5

export const useLiveStore = defineStore('live', () => {
  const session = useSessionStore()
  const isConnected = ref(false)

  // The function runs at every new connection, so it always sends the newest token
  const socket = io({ autoConnect: false, auth: (send) => send({ token: tokenStorage.get() }) })

  socket.on('connect', () => (isConnected.value = true))
  socket.on('disconnect', (reason) => {
    isConnected.value = false
    // Socket.IO connects again by itself, but not when the server ended the connection on purpose:
    // a logout in another tab, a new password, or a blocked account. Then we ask who we are.
    if (reason === 'io server disconnect') setTimeout(checkSession, SECONDS_BEFORE_CHECK * 1000)
  })

  async function checkSession() {
    if (!session.isLoggedIn) return
    try {
      await session.refresh() // the answer 401 leads to the login page
      socket.connect()
    } catch {
      // Nothing to do: without a session there is no live connection
    }
  }

  watch(
    () => session.user?.id,
    (id) => {
      socket.disconnect()
      if (id) socket.connect()
    },
    { immediate: true },
  )

  // Runs the handler for each event. Inside a component it stops when the component goes away.
  function on(eventName, handler) {
    socket.on(eventName, handler)
    const stop = () => socket.off(eventName, handler)
    if (getCurrentScope()) onScopeDispose(stop)
    return stop
  }

  // Small signals to the server, for example "I am typing". They get lost without a connection.
  function send(eventName, data) {
    if (isConnected.value) socket.emit(eventName, data)
  }

  return { isConnected, on, send }
})
