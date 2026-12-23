// The one place where notifications are written. Every module uses it.
import { db } from '../models/index.js'
import { sendLive } from '../live/index.js'

const MAX_LENGTH = 255

export function shorten(text, maxLength = MAX_LENGTH) {
  return text.length <= maxLength ? text : `${text.slice(0, maxLength - 1)}…`
}

// With a transaction, the message is only saved when the change itself is saved.
export async function notify({ userId, type, content, linkPath = null }, transaction) {
  await notifyMany([userId], { type, content, linkPath }, transaction)
}

export async function notifyMany(userIds, { type, content, linkPath = null }, transaction) {
  const message = { type, content: shorten(content), linkPath }
  await db.Notification.bulkCreate(
    userIds.map((userId) => ({ userId, ...message })),
    { transaction },
  )

  // Open browsers show the message at once, but only after the change is really saved.
  const show = () => userIds.forEach((userId) => sendLive(userId, 'notification', message))
  if (transaction) transaction.afterCommit(show)
  else show()
}
