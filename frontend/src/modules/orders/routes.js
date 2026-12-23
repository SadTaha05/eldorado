export default [ 

  { 

    path: '/orders', 

    name: 'orders', 

    component: () => import('./OrdersPage.vue'), 

    meta: { title: 'My orders', requires: 'approved', menu: { label: 'My orders', order: 40 } }, 

  }, 

  { 

    path: '/orders/:id(\\d+)', 

    name: 'order', 

    component: () => import('./OrderPage.vue'), 

    meta: { title: 'Order', requires: 'login' }, 

  }, 

  { 

    path: '/admin/orders', 

    name: 'admin-orders', 

    component: () => import('./AdminOrdersPage.vue'), 

    meta: { title: 'Trades', requires: 'admin', nav: { label: 'Trades', order: 25 } }, 

  }, 

]