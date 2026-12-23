// The rules of the order process in one table. Nothing else decides who may do what.
//
//   PENDING -> ACCEPTED -> HANDED_OVER -> COMPLETED
//      |          |             |
//   REJECTED   CANCELLED     DISPUTED -> COMPLETED or CANCELLED (an admin decides)
//
// by:    who may do this step
// from:  the status before
// to:    the status after
// item:  the new status of the item, if it changes
const STEPS = [
  { name: 'accept', by: 'seller', from: 'PENDING', to: 'ACCEPTED', item: 'RESERVED' },
  { name: 'reject', by: 'seller', from: 'PENDING', to: 'REJECTED' },
  { name: 'cancel', by: 'buyer', from: 'PENDING', to: 'CANCELLED' },
  { name: 'cancel', by: 'buyer', from: 'ACCEPTED', to: 'CANCELLED', item: 'ON_SALE', needsNote: true },
  { name: 'cancel', by: 'seller', from: 'ACCEPTED', to: 'CANCELLED', item: 'ON_SALE', needsNote: true },
  { name: 'handover', by: 'seller', from: 'ACCEPTED', to: 'HANDED_OVER' },
  { name: 'confirm', by: 'buyer', from: 'HANDED_OVER', to: 'COMPLETED', item: 'SOLD' },
  { name: 'dispute', by: 'buyer', from: 'HANDED_OVER', to: 'DISPUTED', needsNote: true },
  { name: 'complete', by: 'admin', from: 'DISPUTED', to: 'COMPLETED', item: 'SOLD', needsNote: true },
  { name: 'refund', by: 'admin', from: 'DISPUTED', to: 'CANCELLED', item: 'ON_SALE', needsNote: true },
]

// An order in one of these states still needs an answer from somebody.
export const OPEN_STATUSES = ['PENDING', 'ACCEPTED', 'HANDED_OVER', 'DISPUTED']

// The step that this person can do now, or undefined.
export function findStep(name, role, status) {
  return STEPS.find((step) => step.name === name && step.by === role && step.from === status)
}

// The names of all steps that this person can do now. The page shows one button for each.
export function possibleSteps(role, status) {
  return STEPS.filter((step) => step.by === role && step.from === status).map((step) => step.name)
}
