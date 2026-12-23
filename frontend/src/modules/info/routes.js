export default [
  {
    path: '/how-it-works',
    name: 'how-it-works',
    component: () => import('./HowItWorksPage.vue'),
    meta: { title: 'How it works', nav: { label: 'How it works', order: 20 } },
  },
]
