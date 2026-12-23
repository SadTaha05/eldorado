export default [ 

  { 

    path: '/notifications', 

    name: 'notifications', 

    component: () => import('./NotificationsPage.vue'), 

    meta: { title: 'Notifications', requires: 'login', menu: { label: 'Notifications', order: 50 } }, 

  }, 

]