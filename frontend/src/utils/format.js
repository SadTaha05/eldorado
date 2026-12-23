// Turns raw values into text for people.
export const CONDITION_LABELS = {
  NEW: 'New',
  LIKE_NEW: 'Like new',
  GOOD: 'Good',
  FAIR: 'Fair',
  POOR: 'Poor',
}

export function formatPrice(price) {
  if (Number(price) === 0) return 'Free'
  return `¥${Number(price).toLocaleString('en-US', { maximumFractionDigits: 2 })}`
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(value) {
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const UNITS = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
]
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

// "3 hours ago", "yesterday", "in 6 days"
export function formatRelative(value) {
  const seconds = (new Date(value).getTime() - Date.now()) / 1000
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relative.format(Math.trunc(seconds / size), unit)
  }
  return 'just now'
}

// Text and colour of each item status
export const ITEM_STATUS = {
  ON_SALE: { label: 'On sale', type: 'success' },
  RESERVED: { label: 'Reserved', type: 'warning' },
  SOLD: { label: 'Sold', type: 'primary' },
  OFF_SHELF: { label: 'Not on sale', type: 'info' },
  REMOVED: { label: 'Removed by an admin', type: 'danger' },
  DELETED: { label: 'Deleted by the seller', type: 'danger' },
}
