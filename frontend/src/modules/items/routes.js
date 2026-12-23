// The home page is the first page for most visitors, so it comes together with the app.
// All other pages load when somebody needs them.
import HomePage from './HomePage.vue'

export default [
  {
    path: '/',
    name: 'home',
    component: HomePage,
    meta: { title: '' },
  },
  {
    path: '/items',
    name: 'browse',
    component: () => import('./BrowsePage.vue'),
    meta: { title: 'Browse items', nav: { label: 'Browse', order: 10 } },
  },
  {
    path: '/items/:id(\\d+)',
    name: 'item',
    component: () => import('./ItemPage.vue'),
    meta: { title: 'Item' },
  },
]
