// Remembers the card that somebody clicked. So the item page can show the picture, the title
// and the price at once, while the rest is still loading.
import { shallowRef } from 'vue'

export const openedItem = shallowRef(null)

// The one card whose picture flies to the next page. See pageTransition.js
export const flyingCard = shallowRef(null)

export function openCard(item, card) {
  openedItem.value = item
  flyingCard.value = card
}
