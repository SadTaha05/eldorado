import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRateLimit } from '../../src/utils/rateLimit.js'
import { messageSchema, startSchema } from '../../src/validators/chat.validator.js'

describe('createRateLimit', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('allows the number of actions, and refuses the next one', () => {
    const isAllowed = createRateLimit({ max: 3, seconds: 60 })
    expect([1, 2, 3, 4].map(() => isAllowed('amina'))).toEqual([true, true, true, false])
  })

  it('counts every user separately', () => {
    const isAllowed = createRateLimit({ max: 1, seconds: 60 })
    expect(isAllowed('amina')).toBe(true)
    expect(isAllowed('omar')).toBe(true)
    expect(isAllowed('amina')).toBe(false)
  })

  it('allows actions again when the old ones are older than the period', () => {
    const isAllowed = createRateLimit({ max: 1, seconds: 60 })
    isAllowed('amina')
    vi.advanceTimersByTime(59_999)
    expect(isAllowed('amina')).toBe(false)
    vi.advanceTimersByTime(1)
    expect(isAllowed('amina')).toBe(true)
  })
})

describe('messageSchema', () => {
  // Boundary values: 0, 1, 1000 and 1001 characters
  it.each([
    ['', false],
    ['   ', false],
    ['a', true],
    ['a'.repeat(1000), true],
    ['a'.repeat(1001), false],
    ['Is it still available? 😊', true],
    ['还在吗', false],
  ])('checks a text', (content, isValid) => {
    expect(messageSchema.safeParse({ content }).success).toBe(isValid)
  })
})

describe('startSchema', () => {
  it.each([
    [{ itemId: 1 }, true],
    [{ orderId: 1 }, true],
    [{}, false],
    [{ itemId: 1, orderId: 1 }, false],
    [{ itemId: 0 }, false],
    [{ itemId: '1' }, false],
  ])('%j: %s', (body, isValid) => {
    expect(startSchema.safeParse(body).success).toBe(isValid)
  })
})
