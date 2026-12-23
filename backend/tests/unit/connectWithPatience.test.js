// Unit tests for the connection to a database that is still asleep.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { connectWithPatience, isNotReady } from '../../src/utils/connectWithPatience.js'

const asleep = () => Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' })
const wrongPassword = () => Object.assign(new Error('Access denied'), { code: 'ER_ACCESS_DENIED_ERROR' })

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('connectWithPatience', () => {
  it('gives back the connection at once when the database is ready', async () => {
    const connect = vi.fn().mockResolvedValue('connection')
    await expect(connectWithPatience(connect, 45)).resolves.toBe('connection')
    expect(connect).toHaveBeenCalledTimes(1)
  })

  it('tries again until the database is awake', async () => {
    const connect = vi
      .fn()
      .mockRejectedValueOnce(asleep())
      .mockRejectedValueOnce(asleep())
      .mockRejectedValueOnce(asleep())
      .mockResolvedValue('connection')

    const result = connectWithPatience(connect, 45)
    await vi.advanceTimersByTimeAsync(5000)

    await expect(result).resolves.toBe('connection')
    expect(connect).toHaveBeenCalledTimes(4)
  })

  it('gives up when the time is over', async () => {
    const connect = vi.fn().mockImplementation(async () => {
      throw asleep()
    })
    const result = expect(connectWithPatience(connect, 10)).rejects.toThrow('ECONNREFUSED')
    await vi.advanceTimersByTimeAsync(10_000)
    await result
    expect(connect.mock.calls.length).toBeGreaterThan(4)
  })

  it.each([
    ['the password is wrong', wrongPassword, 45],
    ['waiting is switched off, as on the own computer', asleep, 0],
  ])('does not wait when %s', async (_reason, createError, seconds) => {
    const connect = vi.fn().mockRejectedValue(createError())
    await expect(connectWithPatience(connect, seconds)).rejects.toThrow()
    expect(connect).toHaveBeenCalledTimes(1)
  })
})

describe('isNotReady', () => {
  it('also understands the errors of Sequelize', () => {
    expect(isNotReady(Object.assign(new Error(), { original: asleep() }))).toBe(true)
    expect(isNotReady(Object.assign(new Error(), { original: wrongPassword() }))).toBe(false)
    expect(isNotReady(new Error('something else'))).toBe(false)
  })
})
