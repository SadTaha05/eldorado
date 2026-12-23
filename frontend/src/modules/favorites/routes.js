export default [
  {
    path: '/favorites',
    name: 'favorites',
    component: () => import('./FavoritesPage.vue'),
    meta: { title: 'Favourites', requires: 'approved', menu: { label: 'Favourites', order: 30 } },
  },
]
