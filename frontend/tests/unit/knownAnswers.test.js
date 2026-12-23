// Unit tests for the memory of public answers.
import { describe, it, expect, vi, beforeEach } from 'vitest'

const get = vi.hoisted(() => vi.fn())
vi.mock('@/api/http', () => ({ http: { get } }))

import { fetchAndRemember, forgetAnswers, recall } from '../../src/api/knownAnswers'

const failure = (status) => Object.assign(new Error('failed'), { status })

beforeEach(() => {
  forgetAnswers()
  get.mockReset()
})

describe('knownAnswers', () => {
  it('knows nothing before the first request', () => {
    expect(recall('/items', { page: 1 })).toBeNull()
  })

  it('remembers an answer, but always asks the server again', async () => {
    get.mockResolvedValueOnce('old').mockResolvedValueOnce('new')
    await fetchAndRemember('/items')
    expect(recall('/items')).toBe('old')
    await fetchAndRemember('/items')
    expect(recall('/items')).toBe('new')
    expect(get).toHaveBeenCalledTimes(2)
  })

  it('does not mix up different filters, and ignores their order and empty ones', async () => {
    get.mockResolvedValueOnce('lamps')
    await fetchAndRemember('/items', { keyword: 'lamp', page: 2, sort: undefined })
    expect(recall('/items', { page: 2, keyword: 'lamp' })).toBe('lamps')
    expect(recall('/items', { keyword: 'lamp' })).toBeNull()
  })

  it('forgets an item that no longer exists', async () => {
    get.mockResolvedValueOnce('item').mockRejectedValueOnce(failure(404))
    await fetchAndRemember('/items/5')
    await expect(fetchAndRemember('/items/5')).rejects.toThrow()
    expect(recall('/items/5')).toBeNull()
  })

  it('keeps the answer when only the connection is gone', async () => {
    get.mockResolvedValueOnce('item').mockRejectedValueOnce(failure(0))
    await fetchAndRemember('/items/5')
    await expect(fetchAndRemember('/items/5')).rejects.toThrow()
    expect(recall('/items/5')).toBe('item')
  })

  it('does not grow without end', async () => {
    get.mockImplementation(async (path) => path)
    for (let id = 1; id <= 41; id += 1) await fetchAndRemember(`/items/${id}`)
    expect(recall('/items/1')).toBeNull()
    expect(recall('/items/41')).toBe('/items/41')
  })
})
