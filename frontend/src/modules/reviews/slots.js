import OrderReviews from './OrderReviews.vue'
import ProfileReviews from './ProfileReviews.vue'

export default [
  { slot: 'order', order: 10, component: OrderReviews },
  { slot: 'profile', order: 10, component: ProfileReviews },
]
