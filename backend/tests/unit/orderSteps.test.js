// Unit tests for the order process. They check every combination of person, status and step,
// so nobody can add a wrong step without noticing it.
import { describe, it, expect } from 'vitest'
import { findStep, OPEN_STATUSES, possibleSteps } from '../../src/utils/orderSteps.js'
import { ORDER_STATUSES } from '../../src/validators/order.validator.js'

const ROLES = ['buyer', 'seller', 'admin']

// The complete list of what is allowed. Everything else must be refused.
const ALLOWED = {
  'buyer PENDING': ['cancel'],
  'buyer ACCEPTED': ['cancel'],
  'buyer HANDED_OVER': ['confirm', 'dispute'],
  'seller PENDING': ['accept', 'reject'],
  'seller ACCEPTED': ['cancel', 'handover'],
  'admin DISPUTED': ['complete', 'refund'],
}
const COMBINATIONS = ROLES.flatMap((role) => ORDER_STATUSES.map((status) => [role, status]))

describe('possible steps', () => {
  it.each(COMBINATIONS)('%s with an order that is %s', (role, status) => {
    expect(possibleSteps(role, status).sort()).toEqual(ALLOWED[`${role} ${status}`] ?? [])
  })
})

describe('the result of a step', () => {
  it.each([
    ['accept', 'seller', 'PENDING', 'ACCEPTED', 'RESERVED'],
    ['reject', 'seller', 'PENDING', 'REJECTED', undefined],
    ['cancel', 'buyer', 'PENDING', 'CANCELLED', undefined],
    ['cancel', 'seller', 'ACCEPTED', 'CANCELLED', 'ON_SALE'],
    ['handover', 'seller', 'ACCEPTED', 'HANDED_OVER', undefined],
    ['confirm', 'buyer', 'HANDED_OVER', 'COMPLETED', 'SOLD'],
    ['dispute', 'buyer', 'HANDED_OVER', 'DISPUTED', undefined],
    ['complete', 'admin', 'DISPUTED', 'COMPLETED', 'SOLD'],
    ['refund', 'admin', 'DISPUTED', 'CANCELLED', 'ON_SALE'],
  ])('%s by the %s: %s becomes %s', (name, role, from, to, item) => {
    expect(findStep(name, role, from)).toMatchObject({ to })
    expect(findStep(name, role, from).item).toBe(item)
  })

  it('asks for a reason when the other side already counts on the trade', () => {
    expect(findStep('cancel', 'buyer', 'PENDING').needsNote).toBeUndefined()
    expect(findStep('cancel', 'buyer', 'ACCEPTED').needsNote).toBe(true)
    expect(findStep('cancel', 'seller', 'ACCEPTED').needsNote).toBe(true)
    expect(findStep('dispute', 'buyer', 'HANDED_OVER').needsNote).toBe(true)
  })

  it('a finished order never changes again', () => {
    const finished = ORDER_STATUSES.filter((status) => !OPEN_STATUSES.includes(status))
    expect(finished.sort()).toEqual(['CANCELLED', 'COMPLETED', 'REJECTED'])
    for (const role of ROLES) for (const status of finished) expect(possibleSteps(role, status)).toEqual([])
  })
})
