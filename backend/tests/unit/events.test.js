// Unit tests for the notice board between the modules.
import { describe, it, expect } from 'vitest'
import { announce, listen } from '../../src/utils/events.js'

describe('events', () => {
  it('calls all listeners in their order and waits for each one', async () => {
    const calls = []
    listen('test.order', async ({ id }) => {
      await new Promise((resolve) => setTimeout(resolve, 5))
      calls.push(`first ${id}`)
    })
    listen('test.order', ({ id }) => calls.push(`second ${id}`))
    await announce('test.order', { id: 4 })
    expect(calls).toEqual(['first 4', 'second 4'])
  })

  it('does nothing when nobody listens', async () => {
    await expect(announce('test.nobody', {})).resolves.toBeUndefined()
  })

  it('gives the error of a listener back, so a transaction can stop', async () => {
    listen('test.error', () => {
      throw new Error('No')
    })
    await expect(announce('test.error', {})).rejects.toThrow('No')
  })
})
