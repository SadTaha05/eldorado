// When the first page is ready, the browser has nothing to do. It uses this time to load the code
// of the other pages and the list of items. So the next click does not have to wait for them.
import { fetchAndRemember, recall } from '@/api/knownAnswers'

const PAUSE = 2000 // milliseconds after the last page change
const NEXT_LISTS = ['/items', '/categories', '/meetup-points']

const loaded = new Set()
let timer = null

// Only pages that this person may open
export function pagesToLoad(routes, { isLoggedIn, isAdmin }) {
  return routes.filter(({ meta, components }) => {
    if (typeof components?.default !== 'function') return false
    if (meta.requires === 'admin') return isAdmin
    if (meta.requires === 'guest') return !isLoggedIn
    return !meta.requires || isLoggedIn
  })
}

async function loadNow(router, session) {
  for (const { path, components } of pagesToLoad(router.getRoutes(), session)) {
    if (loaded.has(path)) continue
    loaded.add(path)
    // One after the other, so a click of the visitor always has room
    await components.default().catch(() => loaded.delete(path))
  }
  for (const list of NEXT_LISTS) {
    if (!recall(list)) await fetchAndRemember(list).catch(() => {})
  }
}

export function loadAhead(router, session) {
  if (navigator.connection?.saveData) return // the visitor wants to save data
  clearTimeout(timer)
  timer = setTimeout(() => loadNow(router, session), PAUSE)
}
