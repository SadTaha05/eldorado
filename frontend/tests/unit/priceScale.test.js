import { describe, expect, it } from 'vitest'
import { judge, positionOf } from '@/modules/prices/priceScale'

const GUIDE = { lowest: 10, average: 30, highest: 60 }

describe('positionOf', () => {
  it.each([
    [10, 0],
    [35, 50],
    [60, 100],
    [5, 0], // never outside of the line
    [900, 100],
  ])('puts ¥%d at %d percent', (price, percent) => {
    expect(positionOf(price, GUIDE)).toBe(percent)
  })

  it('uses the middle when all students paid the same price', () => {
    expect(positionOf(20, { lowest: 20, highest: 20 })).toBe(50)
  })
})

describe('judge', () => {
  it.each([
    [0, 'gift'],
    [9.99, 'Lower than every'],
    [10, 'good price'],
    [30, 'good price'],
    [30.01, 'Above the average'],
    [60, 'Above the average'],
    [60.01, 'Higher than every'],
  ])('says something about ¥%d', (price, text) => {
    expect(judge(price, GUIDE)).toContain(text)
  })
})
