// Shared logic of all lists with filters and pages: load, search, change the page.
import { onMounted, reactive, ref, watch } from 'vue'
import { http } from '@/api/http'

export function usePagedList(path, initialFilter = {}) {
  const filter = reactive({ ...initialFilter })
  const page = ref(1)
  const result = ref({ items: [], total: 0, pageSize: 10 })
  const isLoading = ref(true)
  const error = ref('')
  let lastRequest = 0

  async function load() {
    const thisRequest = ++lastRequest
    isLoading.value = true
    error.value = ''
    try {
      // Empty filters are not sent at all
      const used = Object.fromEntries(Object.entries(filter).filter(([, value]) => value !== '' && value !== null))
      const answer = await http.get(path, { params: { ...used, page: page.value } })
      if (thisRequest !== lastRequest) return // a newer request is already running
      result.value = answer
      // The last entry of a page was deleted: go to the page before
      if (answer.items.length === 0 && page.value > 1) page.value -= 1
    } catch (failure) {
      if (thisRequest === lastRequest) error.value = failure.message
    } finally {
      if (thisRequest === lastRequest) isLoading.value = false
    }
  }

  // New filters start again at page 1. The watcher below loads the list when the page changes.
  function search() {
    if (page.value === 1) load()
    else page.value = 1
  }

  watch(page, load)
  onMounted(load)

  return { filter, page, result, isLoading, error, load, search }
}
