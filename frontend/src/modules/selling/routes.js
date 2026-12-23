export default [
  {
    path: '/sell',
    name: 'sell',
    component: () => import('./SellPage.vue'),
    meta: { title: 'Sell an item', requires: 'approved', nav: { label: 'Sell an item', order: 90, isMain: true } },
  },
  {
    path: '/my-items',
    name: 'my-items',
    component: () => import('./MyItemsPage.vue'),
    meta: { title: 'My items', requires: 'approved', menu: { label: 'My items', order: 20 } },
  },
  {
    path: '/items/:id(\\d+)/edit',
    name: 'edit-item',
    component: () => import('./EditItemPage.vue'),
    meta: { title: 'Edit item', requires: 'approved' },
  },
]
