// Allows only some actions in a period of time, for example 20 messages in one minute.
// It counts for each user separately and forgets everything that is older than the period.
export function createRateLimit({ max, seconds }) {
  const times = new Map()

  // Returns true when the action is allowed, and counts it
  return function isAllowed(key) {
    const now = Date.now()
    const recent = (times.get(key) ?? []).filter((time) => now - time < seconds * 1000)
    const allowed = recent.length < max
    if (allowed) recent.push(now)
    times.set(key, recent)
    return allowed
  }
}
