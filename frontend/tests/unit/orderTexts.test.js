import { describe, expect, it } from 'vitest'
import { nextStepText } from '@/modules/orders/orderTexts'

const ORDER = { buyer: { name: 'Omar' }, seller: { name: 'Amina' }, meetupPoint: { name: 'Library main entrance' } }

describe('nextStepText', () => {
  it.each([
    ['buyer', 'PENDING', 'Amina'],
    ['seller', 'PENDING', 'Omar waits for your answer'],
    ['buyer', 'ACCEPTED', 'Check the item first, then pay'],
    ['seller', 'ACCEPTED', 'Library main entrance'],
    ['buyer', 'HANDED_OVER', '72 hours'],
    ['admin', 'DISPUTED', 'decide'],
  ])('tells the %s what to do when the order is %s', (role, status, text) => {
    expect(nextStepText({ ...ORDER, role, status })).toContain(text)
  })

  it.each(['COMPLETED', 'REJECTED', 'CANCELLED'])('says nothing when the order is %s', (status) => {
    expect(nextStepText({ ...ORDER, role: 'buyer', status })).toBe('')
  })
})
