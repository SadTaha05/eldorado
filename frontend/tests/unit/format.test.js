import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatPrice, formatRelative } from '@/utils/format'

describe('formatPrice', () => {
  // The smallest and the largest price of the platform, and the values next to them
  it.each([
    [0, 'Free'],
    ['0.00', 'Free'],
    [0.01, '¥0.01'],
    [1, '¥1'],
    [40, '¥40'],
    [12.5, '¥12.5'],
    [1911, '¥1,911'],
    [99999.99, '¥99,999.99'],
  ])('writes %s as %s', (price, text) => {
    expect(formatPrice(price)).toBe(text)
  })
})

describe('formatRelative', () => {
  const NOW = new Date('2026-12-23T12:00:00Z')
  const before = (seconds) => new Date(NOW.getTime() - seconds * 1000)
  beforeEach(() => vi.useFakeTimers({ now: NOW }))
  afterEach(() => vi.useRealTimers())

  it.each([
    [0, 'just now'],
    [59, 'just now'],
    [60, '1 minute ago'],
    [3599, '59 minutes ago'],
    [3600, '1 hour ago'],
    [24 * 3600, 'yesterday'],
    [7 * 24 * 3600, 'last week'],
    [-6 * 24 * 3600, 'in 6 days'],
  ])('%i seconds ago is "%s"', (seconds, text) => {
    expect(formatRelative(before(seconds))).toBe(text)
  })
})
