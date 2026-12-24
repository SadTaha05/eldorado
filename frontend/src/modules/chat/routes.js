export default [
  {
    path: '/messages/:id(\\d+)?',
    name: 'messages',
    component: () => import('./MessagesPage.vue'),
    meta: { title: 'Messages', requires: 'approved', menu: { label: 'Messages', order: 35 } },
  },
]
