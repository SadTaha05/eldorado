// Puts the messages of one day together, so the chat can show "Today", "Yesterday" or a date.
import { formatDate } from '@/utils/format'


const DAY = 24 * 3600 * 1000
const startOfDay = (date) => new Date(date).setHours(0, 0, 0, 0)


export function dayTitle(date, now = new Date()) {
  const days = Math.round((startOfDay(now) - startOfDay(date)) / DAY)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return formatDate(date)
}


// [{ title: 'Today', messages: [...] }]
export function groupByDay(messages, now = new Date()) {
  const groups = []
  for (const message of messages) {
    const title = dayTitle(message.createdAt, now)
    if (groups.at(-1)?.title !== title) groups.push({ title, messages: [] })
    groups.at(-1).messages.push(message)
  }
  return groups
}


// Adds new messages to a list. The same message can come twice: as the answer of the server
// and over the live connection.
export function addMessages(list, added) {
  const known = new Set(list.map(({ id }) => id))
  return [...list, ...added.filter(({ id }) => !known.has(id))].sort((a, b) => a.id - b.id)
}
