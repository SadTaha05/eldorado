// Unit tests for the login token.
import { describe, it, expect, vi, afterEach } from 'vitest'
import jwt from 'jsonwebtoken'
import { createToken, verifyToken } from '../../src/utils/token.js'
import { env } from '../../src/config/env.js'

const USER = { id: 7, role: 'user', tokenVersion: 2 }
const MINUTE = 60 * 1000

afterEach(() => vi.useRealTimers())

describe('token', () => {
  it('contains only the ID, the role and the version', () => {
    const { iat, exp, sub, ...content } = verifyToken(createToken({ ...USER, email: 'a@b.test', password: 'hash' }))
    expect(content).toEqual({ userId: 7, role: 'user', tokenVersion: 2 })
    expect(exp - iat).toBe(2 * 60 * 60)
  })

  it('is valid for 2 hours and not longer', () => {
    vi.useFakeTimers()
    const token = createToken(USER)
    vi.advanceTimersByTime(119 * MINUTE)
    expect(verifyToken(token)).not.toBeNull()
    vi.advanceTimersByTime(2 * MINUTE)
    expect(verifyToken(token)).toBeNull()
  })

  it('is refused when somebody changed it or signed it with another key', () => {
    const [head, , signature] = createToken(USER).split('.')
    const adminContent = Buffer.from(JSON.stringify({ userId: 1, role: 'admin', tokenVersion: 0 })).toString('base64url')
    expect(verifyToken(`${head}.${adminContent}.${signature}`)).toBeNull()
    expect(verifyToken(jwt.sign({ userId: 1 }, 'another key'))).toBeNull()
    expect(verifyToken(jwt.sign({ userId: 1 }, null, { algorithm: 'none' }))).toBeNull()
    expect(verifyToken('nonsense')).toBeNull()
    expect(env.jwtSecret.length).toBeGreaterThan(20)
  })
})
