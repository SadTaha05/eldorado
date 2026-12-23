// Unit tests for the rules of the order form.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createOrderSchema, resolveSchema, stepSchema } from '../../src/validators/order.validator.js'

const NOW = new Date('2026-12-23T10:00:00Z')
const MINUTE = 60 * 1000
const DAY = 24 * 60 * MINUTE
const later = (milliseconds) => new Date(NOW.getTime() + milliseconds).toISOString()

const GOOD_ORDER = { itemId: 2, offerPrice: 35, meetupPointId: 1, meetAt: later(DAY), note: 'Hello' }
const isValid = (changes) => createOrderSchema.safeParse({ ...GOOD_ORDER, ...changes }).success

beforeEach(() => vi.useFakeTimers({ now: NOW }))
afterEach(() => vi.useRealTimers())

describe('meeting time: later than now, within 14 days', () => {
  it.each([
    ['one minute ago', -MINUTE, false],
    ['now', 0, false],
    ['in one minute', MINUTE, true],
    ['in exactly 14 days', 14 * DAY, true],
    ['in 14 days and one minute', 14 * DAY + MINUTE, false],
  ])('%s', (name, distance, expected) => {
    expect(isValid({ meetAt: later(distance) })).toBe(expected)
  })

  it('understands the time zone of the browser', () => {
    const result = createOrderSchema.parse({ ...GOOD_ORDER, meetAt: '2026-12-24T18:00:00+08:00' })
    expect(result.meetAt.toISOString()).toBe('2026-12-24T10:00:00.000Z')
  })

  it('refuses text that is not a time', () => {
    expect(isValid({ meetAt: 'tomorrow' })).toBe(false)
    expect(isValid({ meetAt: '2026-12-24 18:00' })).toBe(false)
    expect(isValid({ meetAt: null })).toBe(false)
  })
})

describe('offer price', () => {
  it.each([
    [-0.01, false],
    [0, true],
    [0.01, true],
    [99999.99, true],
    [100000, false],
    [10.555, false],
    ['35', false],
    [null, false],
  ])('%s: %s', (offerPrice, expected) => {
    expect(isValid({ offerPrice })).toBe(expected)
  })
})

describe('texts', () => {
  it('the note is optional, but it must be English and short', () => {
    expect(createOrderSchema.parse({ ...GOOD_ORDER, note: '' }).note).toBeNull()
    expect(isValid({ note: undefined })).toBe(true)
    expect(isValid({ note: 'x'.repeat(300) })).toBe(true)
    expect(isValid({ note: 'x'.repeat(301) })).toBe(false)
    expect(isValid({ note: '你好' })).toBe(false)
  })

  it('a reason has 5 to 200 characters', () => {
    expect(stepSchema.safeParse({}).success).toBe(true)
    expect(stepSchema.safeParse({ note: 'four' }).success).toBe(false)
    expect(stepSchema.safeParse({ note: 'fives' }).success).toBe(true)
    expect(stepSchema.safeParse({ note: 'x'.repeat(201) }).success).toBe(false)
    expect(resolveSchema.safeParse({ result: 'COMPLETED' }).success).toBe(false)
    expect(resolveSchema.safeParse({ result: 'PENDING', note: 'Wrong result' }).success).toBe(false)
  })
})
