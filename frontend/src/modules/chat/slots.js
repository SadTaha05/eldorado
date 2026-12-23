import ChatButton from './ChatButton.vue'
import ItemChatButton from './ItemChatButton.vue'
import OrderChatButton from './OrderChatButton.vue'


export default [
  { slot: 'header', order: 5, component: ChatButton },
  { slot: 'item-actions', order: 10, component: ItemChatButton },
  { slot: 'order', order: 5, component: OrderChatButton },
]
