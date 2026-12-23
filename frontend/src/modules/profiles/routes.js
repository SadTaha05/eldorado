export default [
  {
    path: '/users/:id(\\d+)',
    name: 'profile',
    component: () => import('./ProfilePage.vue'),
    meta: { title: 'Profile' },
  },
]
