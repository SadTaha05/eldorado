import { describe, expect, it } from 'vitest'
import { isEditOpen, isReviewOpen, reviewUntil, summarize } from '../../src/utils/reviewRules.js'

const DONE = new Date('2026-12-01T10:00:00Z')
const after = (days, seconds = 0) => new Date(DONE.getTime() + (days * 24 * 3600 + seconds) * 1000)

describe('time limits for reviews', () => {
  it('ends 14 days after the trade', () => {
    expect(reviewUntil(DONE).toISOString()).toBe('2026-12-15T10:00:00.000Z')
  })

  // Boundary values: the last second before the limit, the limit, the first second after it
  it.each([
    [0, 0, true],
    [14, -1, true],
    [14, 0, true],
    [14, 1, false],
    [30, 0, false],
  ])('a review after %i days and %i seconds: %s', (days, seconds, expected) => {
    expect(isReviewOpen(DONE, after(days, seconds))).toBe(expected)
  })

  it('is closed while the trade is not complete', () => {
    expect(isReviewOpen(null)).toBe(false)
  })

  it.each([
    [7, 0, true],
    [7, 1, false],
  ])('a change after %i days and %i seconds: %s', (days, seconds, expected) => {
    expect(isEditOpen(DONE, after(days, seconds))).toBe(expected)
  })
})

describe('summarize', () => {
  it('has no average without reviews', () => {
    expect(summarize([])).toEqual({ count: 0, average: null, stars: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } })
  })

  it('counts each number of stars', () => {
    expect(summarize([5, 5, 4, 1])).toEqual({ count: 4, average: 3.8, stars: { 5: 2, 4: 1, 3: 0, 2: 0, 1: 1 } })
  })

  it.each([
    [[5, 4], 4.5],
    [[5, 5, 4], 4.7],
    [[4, 4, 5], 4.3],
    [[1], 1],
  ])('the average of %j is %d', (ratings, average) => {
    expect(summarize(ratings).average).toBe(average)
  })
})
