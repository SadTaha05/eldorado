// Unit tests for the date on campus.
import { describe, it, expect, vi, afterEach } from 'vitest'
import { campusDate } from '../../src/utils/campusDate.js'

afterEach(() => vi.useRealTimers())

describe('campusDate', () => {
  it.each([
    ['2026-12-23T15:59:59Z', '2026-12-23'], // one second before midnight on campus
    ['2026-12-23T16:00:00Z', '2026-12-24'], // midnight on campus
    ['2026-12-31T20:00:00Z', '2027-01-01'], // a new year
  ])('at %s it is %s in Nanjing', (time, expected) => {
    vi.useFakeTimers({ now: new Date(time) })
    expect(campusDate()).toBe(expected)
  })

  it('can look into the future', () => {
    vi.useFakeTimers({ now: new Date('2026-12-23T04:00:00Z') })
    expect(campusDate(14)).toBe('2027-01-06')
  })
})
