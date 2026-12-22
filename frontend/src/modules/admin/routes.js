export default [
  {
    path: '/admin',
    redirect: '/admin/users',
  },
  {
    path: '/admin/users',
    name: 'admin-users',
    component: () => import('./UsersPage.vue'),
    meta: { title: 'Users', requires: 'admin', nav: { label: 'Users', order: 10 } },
  },
]
