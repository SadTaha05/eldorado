export default [
  {
    path: '/reports',
    name: 'my-reports',
    component: () => import('./MyReportsPage.vue'),
    meta: { title: 'My reports', requires: 'approved', menu: { label: 'My reports', order: 80 } },
  },
]
