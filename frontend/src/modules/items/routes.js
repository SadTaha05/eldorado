export default [
  {
    path: '/',
    name: 'home',
    component: () => import('./HomePage.vue'),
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
