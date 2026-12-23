// The note that slides in at the edge of the screen when something happens at this moment.
// Every module can show one: useLiveNoteStore().show({ content, linkPath })
import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { useSessionStore } from '@/stores/session'

const SECONDS_ON_SCREEN = 7

export const useLiveNoteStore = defineStore('liveNote', () => {
  const note = ref(null)
  let timer

  function show({ content, linkPath }) {
    note.value = { content, linkPath }
    clearTimeout(timer)
    timer = setTimeout(hide, SECONDS_ON_SCREEN * 1000)
  }

  function hide() {
    note.value = null
  }

  // The next person on this computer must not read it
  const session = useSessionStore()
  watch(() => session.user?.id, hide)

  return { note, show, hide }
})
