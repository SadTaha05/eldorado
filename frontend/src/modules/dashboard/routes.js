export default [
  {
    path: '/admin',
    name: 'admin-dashboard',
    component: () => import('./DashboardPage.vue'),
    meta: { title: 'Dashboard', requires: 'admin', nav: { label: 'Dashboard', order: 5 } },
  },
]
