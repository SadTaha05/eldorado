// Soft change between two pages (View Transitions API). Browsers without it change the page directly.
import { nextTick } from 'vue'
import { flyingCard } from './openedItem'
import { prefersLessMotion } from './motion'

export function usePageTransitions(router) {
  let showNewPage = null

  function finish() {
    showNewPage?.()
    showNewPage = null
  }

  // The browser takes a picture of the old page, then we continue with the navigation.
  router.beforeResolve((to, from) => {
    const isFirstPage = from.matched.length === 0
    if (isFirstPage || to.path === from.path || !document.startViewTransition || prefersLessMotion()) return true

    return new Promise((goOn) => {
      const transition = document.startViewTransition(
        () =>
          new Promise((done) => {
            showNewPage = done
            goOn(true)
          }),
      )
      // A second click during the change stops the first transition. That is fine.
      transition.ready.catch(() => {})
      transition.finished.catch(() => {})
    })
  })

  router.afterEach(async () => {
    flyingCard.value = null
    await nextTick() // Vue draws the new page
    setTimeout(finish) // the router scrolls to the right place
  })
  router.onError(finish)
}
