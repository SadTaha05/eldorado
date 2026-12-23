// Knows which items the user saved, so every heart on every page shows the same.
import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { http } from '@/api/http'
import { useSessionStore } from '@/stores/session'

export const useFavoritesStore = defineStore('favorites', () => {
  const session = useSessionStore()
  const items = ref([])
  const savedIds = computed(() => new Set(items.value.map((item) => item.id)))

  async function load() {
    items.value = await http.get('/users/me/favorites')
  }

  // Load the list after a login, and forget it after a logout
  watch(
    () => session.canTrade && session.user.id,
    (isTrader) => {
      items.value = []
      if (isTrader) load().catch(() => {})
    },
    { immediate: true },
  )

  const isSaved = (id) => savedIds.value.has(id)

  // The heart changes at once. If the server refuses, it changes back.
  async function toggle(item) {
    const before = items.value
    const wasSaved = isSaved(item.id)
    items.value = wasSaved ? before.filter(({ id }) => id !== item.id) : [item, ...before]
    try {
      await (wasSaved ? http.delete(`/items/${item.id}/favorite`) : http.put(`/items/${item.id}/favorite`))
    } catch (failure) {
      items.value = before
      throw failure
    }
  }

  return { items, load, isSaved, toggle }
})
