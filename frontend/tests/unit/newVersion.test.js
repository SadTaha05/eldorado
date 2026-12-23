// Unit tests for tabs that are still open when a new version goes online.
import { describe, it, expect, vi } from 'vitest'

vi.mock('element-plus', () => ({ ElMessage: { error: vi.fn() } }))

import { isMissingFile, mayReload } from '../../src/router/newVersion'

describe('isMissingFile', () => {
  it.each([
    ['Chrome', 'Failed to fetch dynamically imported module: https://example.com/assets/BrowsePage-1.js'],
    ['Firefox', 'error loading dynamically imported module: https://example.com/assets/BrowsePage-1.js'],
    ['Safari', 'Importing a module script failed.'],
    ['Vite', 'Unable to preload CSS for /assets/BrowsePage-1.css'],
  ])('knows the words of %s', (_browser, message) => {
    expect(isMissingFile(new Error(message))).toBe(true)
  })

  it('ignores all other errors', () => {
    expect(isMissingFile(new Error('Cannot read properties of undefined'))).toBe(false)
    expect(isMissingFile(undefined)).toBe(false)
  })
})

describe('mayReload', () => {
  it('reloads once, but not again and again', () => {
    expect(mayReload(null, 1_000_000)).toBe(true)
    expect(mayReload('995000', 1_000_000)).toBe(false)
    expect(mayReload('900000', 1_000_000)).toBe(true)
  })
})
