import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fillDays } from '../../src/services/stats.service.js'

describe('fillDays', () => {
  beforeEach(() => vi.useFakeTimers({ now: new Date('2026-12-23T10:00:00Z') }))
  afterEach(() => vi.useRealTimers())

  it('adds the days on which nothing happened', () => {
    expect(fillDays([{ day: '2026-12-22', count: 3 }], 3)).toEqual([
      { date: '2026-12-21', count: 0 },
      { date: '2026-12-22', count: 3 },
      { date: '2026-12-23', count: 0 },
    ])
  })

  it('turns the numbers of MySQL, which come as text, into real numbers', () => {
    expect(fillDays([{ day: '2026-12-23', count: '12' }], 1)).toEqual([{ date: '2026-12-23', count: 12 }])
  })

  it('ignores days outside the range', () => {
    expect(fillDays([{ day: '2026-11-01', count: 5 }], 2).every(({ count }) => count === 0)).toBe(true)
  })

  // At 23:30 in London it is already the next morning in Nanjing
  it('uses the day of the campus, not of the server', () => {
    vi.setSystemTime(new Date('2026-12-23T23:30:00Z'))
    expect(fillDays([], 1)[0].date).toBe('2026-12-24')
  })

  it('works over the end of a year', () => {
    vi.setSystemTime(new Date('2027-01-01T04:00:00Z'))
    expect(fillDays([], 3).map(({ date }) => date)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01'])
  })
})
