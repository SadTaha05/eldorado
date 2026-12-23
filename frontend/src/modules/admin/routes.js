export default [
  {
    path: '/admin/users',
    name: 'admin-users',
    component: () => import('./UsersPage.vue'),
    meta: { title: 'Users', requires: 'admin', nav: { label: 'Users', order: 10 } },
  },
]
