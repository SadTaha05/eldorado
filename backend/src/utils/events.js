// A notice board between the modules.
// One module announces what happened; other modules listen and do their part.
// So the item module does not need to know the order module.
//
// Events of the project:
//   'item.gone'  { itemId, reason, changedBy, transaction }  an item was removed or deleted
const listeners = new Map()

export function listen(eventName, listener) {
  listeners.set(eventName, [...(listeners.get(eventName) ?? []), listener])
}

// The listeners run one after the other. If one of them throws an error,
// the caller gets it, and the whole database transaction is cancelled.
export async function announce(eventName, details) {
  for (const listener of listeners.get(eventName) ?? []) {
    await listener(details)
  }
}
