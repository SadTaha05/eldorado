export default [
  {
    path: '/admin/items',
    name: 'admin-items',
    component: () => import('./ItemsPage.vue'),
    meta: { title: 'All items', requires: 'admin', nav: { label: 'Items', order: 20 } },
  },
  {
    path: '/admin/reports',
    name: 'admin-reports',
    component: () => import('./ReportsPage.vue'),
    meta: { title: 'Reports', requires: 'admin', nav: { label: 'Reports', order: 30 } },
  },
  {
    path: '/admin/records',
    name: 'admin-records',
    component: () => import('./RecordsPage.vue'),
    meta: { title: 'Records', requires: 'admin', nav: { label: 'Records', order: 60 } },
  },
]
