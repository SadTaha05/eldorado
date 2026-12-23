// A new version of the website gets new file names. A tab that is still open knows only the old names,
// so the next page cannot load. Then we open the page again from the server, now in the new version.
import { ElMessage } from 'element-plus'

const KEY = 'eldorado.reloadedAt'
const ONCE_IN = 20_000 // milliseconds: never reload again and again when something else is wrong

export function isMissingFile(error) {
  // Every browser has its own words for this error, and Vite has one for a missing style file
  return /dynamically imported module|importing a module script failed|unable to preload css/i.test(error?.message ?? '')
}

export function mayReload(lastReload, now) {
  return !lastReload || now - Number(lastReload) > ONCE_IN
}

async function serverAnswers() {
  try {
    return (await fetch('/api/health', { cache: 'no-store' })).ok
  } catch {
    return false
  }
}

export function useNewVersion(router) {
  router.onError(async (error, to) => {
    if (!isMissingFile(error)) return
    if (mayReload(sessionStorage.getItem(KEY), Date.now()) && (await serverAnswers())) {
      sessionStorage.setItem(KEY, Date.now())
      window.location.assign(to.fullPath)
    } else {
      ElMessage.error('This page did not load. Check your connection and try again.')
    }
  })
}
