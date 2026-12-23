// Collects the pages of all modules and decides who may open which page.
//
// A module only needs a file src/modules/<name>/routes.js. A route can have:
//   meta.title     text for the browser tab
//   meta.requires  'guest', 'login', 'approved' or 'admin'
//   meta.nav       { label, order }: adds a link to the header (or to the admin menu)
//                  isMain: true shows this link as the gold button
//   meta.menu      { label, order }: adds a link to the menu of the user
import { createRouter, createWebHistory } from 'vue-router'
import { setSessionEndHandler } from '@/api/http'
import { useSessionStore } from '@/stores/session'
import { usePageTransitions } from '@/utils/pageTransition'
import { loadAhead } from './loadAhead'
import { useNewVersion } from './newVersion'

const files = import.meta.glob('../modules/*/routes.js', { eager: true })
const moduleRoutes = Object.values(files).flatMap((file) => file.default)

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...moduleRoutes,
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/modules/common/NotFoundPage.vue'),
      meta: { title: 'Page not found' },
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash }
    // New filters on the same page must not jump to the top
    return to.path === from.path ? false : { top: 0 }
  },
})

router.beforeEach(async (to) => {
  const session = useSessionStore()
  await session.restore()

  const { requires } = to.meta
  if (requires === 'guest' && session.isLoggedIn) return { path: '/' }
  if (['login', 'approved', 'admin'].includes(requires) && !session.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (requires === 'admin' && !session.isAdmin) return { path: '/' }
  if (requires === 'approved' && !session.canTrade) return { name: 'account' }
  return true
})

usePageTransitions(router)
useNewVersion(router)

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | El Dorado` : 'El Dorado'
  loadAhead(router, useSessionStore())
})

setSessionEndHandler(() => {
  const session = useSessionStore()
  session.clear()
  const current = router.currentRoute.value
  if (['login', 'approved', 'admin'].includes(current.meta.requires)) {
    router.push({ name: 'login', query: { redirect: current.fullPath } })
  }
})
