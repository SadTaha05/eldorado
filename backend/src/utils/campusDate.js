// A date as text, for example 2026-12-31. The campus is in China (UTC+8),
// so "today" must not depend on the place of the server.
const HOUR = 3600 * 1000

export function campusDate(daysFromToday = 0) {
  const time = Date.now() + 8 * HOUR + daysFromToday * 24 * HOUR
  return new Date(time).toISOString().slice(0, 10)
}
