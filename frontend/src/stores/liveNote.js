// The note that slides in at the edge of the screen when something happens at this moment.
// Every module can show one: useLiveNoteStore().show({ content, linkPath })
import { ref } from 'vue'
import { defineStore } from 'pinia'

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

  return { note, show, hide }
})
