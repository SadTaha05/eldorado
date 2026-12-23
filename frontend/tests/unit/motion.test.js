import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { drawingName } from '@/modules/items/categoryArt'
import { easeOut, play } from '@/utils/motion'

describe('easeOut', () => {
  it('starts at 0, ends at 1 and is fast at the beginning', () => {
    expect(easeOut(0)).toBe(0)
    expect(easeOut(1)).toBe(1)
    expect(easeOut(0.5)).toBeGreaterThan(0.5)
  })
})

describe('play', () => {
  let wantsLessMotion
  beforeEach(() => {
    wantsLessMotion = false
    let now = 0
    vi.stubGlobal('window', { matchMedia: () => ({ matches: wantsLessMotion }) })
    vi.stubGlobal('performance', { now: () => now })
    vi.stubGlobal('requestAnimationFrame', (callback) => setTimeout(() => callback((now += 50)), 0))
    vi.stubGlobal('cancelAnimationFrame', clearTimeout)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('goes from 0 to exactly 1', async () => {
    const steps = []
    await new Promise((onEnd) => play({ duration: 200, onStep: (part) => steps.push(part), onEnd }))
    expect(steps.at(-1)).toBe(1)
    expect(steps).toEqual([...steps].sort((a, b) => a - b))
  })

  it('jumps to the end for people who switched off animations', () => {
    wantsLessMotion = true
    const steps = []
    play({ duration: 200, onStep: (part) => steps.push(part) })
    expect(steps).toEqual([1])
  })
})

describe('drawingName', () => {
  it.each([
    ['Books and study', 'books'],
    ['ELECTRONICS', 'electronics'],
    ['Kitchen', 'kitchen'],
    ['Dorm and furniture', 'dorm'],
    ['Bikes and transport', 'bikes'],
    ['Sports and hobbies', 'sports'],
    ['Clothes and bags', 'clothes'],
    ['Something that an admin invents', 'other'],
  ])('finds a drawing for "%s"', (category, drawing) => {
    expect(drawingName(category)).toBe(drawing)
  })
})
