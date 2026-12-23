export default [
  {
    path: '/admin/categories',
    name: 'admin-categories',
    component: () => import('./CategoriesPage.vue'),
    meta: { title: 'Categories', requires: 'admin', nav: { label: 'Categories', order: 40 } },
  },
  {
    path: '/admin/meetup-points',
    name: 'admin-meetup-points',
    component: () => import('./MeetupPointsPage.vue'),
    meta: { title: 'Meet-up points', requires: 'admin', nav: { label: 'Meet-up points', order: 50 } },
  },
]
