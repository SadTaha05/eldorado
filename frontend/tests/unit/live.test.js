// The live connection must come back, also after errors that Socket.IO does not repair by itself.
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { useLiveStore } from '@/stores/live'
import { useSessionStore } from '@/stores/session'

const socket = vi.hoisted(() => {
  const handlers = {}
  return {
    active: false,
    connect: vi.fn(),
    disconnect: vi.fn(),
    on: (name, handler) => (handlers[name] = handler),
    off: vi.fn(),
    arrive: (name, data) => handlers[name](data),
  }
})
vi.mock('socket.io-client', () => ({ io: () => socket }))

let session
beforeEach(async () => {
  vi.useFakeTimers()
  vi.stubGlobal('localStorage', { getItem: () => 'token', setItem() {}, removeItem() {} })
  setActivePinia(createPinia())
  session = useSessionStore()
  session.user = { id: 2 }
  useLiveStore()
  await nextTick()
  socket.connect.mockClear()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('live store', () => {
  it('connects again after the server refused the connection for a moment', async () => {
    session.refresh = vi.fn().mockResolvedValue()
    socket.arrive('connect_error', new Error('database'))
    await vi.advanceTimersByTimeAsync(1500)
    expect(session.refresh).toHaveBeenCalledTimes(1)
    expect(socket.connect).toHaveBeenCalledTimes(1)
  })

  it('waits longer after each failed try', async () => {
    session.refresh = vi.fn().mockRejectedValue({ status: 0 })
    socket.arrive('connect_error', new Error('database'))
    await vi.advanceTimersByTimeAsync(1500)
    expect(session.refresh).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(2900)
    expect(session.refresh).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(100)
    expect(session.refresh).toHaveBeenCalledTimes(2)
  })

  it('stops when the session is really over', async () => {
    session.refresh = vi.fn().mockRejectedValue({ status: 401 })
    socket.arrive('disconnect', 'io server disconnect')
    await vi.advanceTimersByTimeAsync(60_000)
    expect(session.refresh).toHaveBeenCalledTimes(1)
    expect(socket.connect).not.toHaveBeenCalled()
  })
})
