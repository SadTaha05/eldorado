// Slows down password guessing: 5 wrong logins in a row lock one email for 15 minutes.
// The counter lives in memory, so a restart of the server clears it.
import { ApiError } from '../utils/ApiError.js'

const MAX_FAILURES = 5
const LOCK_MS = 15 * 60 * 1000

const failures = new Map() // email -> { count, lastFailure }

export function checkNotLocked(email, now = Date.now()) {
  const entry = failures.get(email)
  if (!entry) return
  if (now - entry.lastFailure >= LOCK_MS) {
    failures.delete(email)
    return
  }
  if (entry.count >= MAX_FAILURES) {
    const minutes = Math.ceil((LOCK_MS - (now - entry.lastFailure)) / 60000)
    throw ApiError.tooMany(`Too many wrong logins. Try again in ${minutes} minutes.`)
  }
}

export function recordFailure(email, now = Date.now()) {
  const count = (failures.get(email)?.count ?? 0) + 1
  failures.set(email, { count, lastFailure: now })
}

export function clearFailures(email) {
  failures.delete(email)
}
