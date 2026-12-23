// The one place where notifications are written. Every module uses it.
import { db } from '../models/index.js'

const MAX_LENGTH = 255

export function shorten(text, maxLength = MAX_LENGTH) {
  return text.length <= maxLength ? text : `${text.slice(0, maxLength - 1)}…`
}

// With a transaction, the message is only saved when the change itself is saved.
export async function notify({ userId, type, content, linkPath = null }, transaction) {
  await notifyMany([userId], { type, content, linkPath }, transaction)
}

export async function notifyMany(userIds, { type, content, linkPath = null }, transaction) {
  const rows = userIds.map((userId) => ({ userId, type, content: shorten(content), linkPath }))
  await db.Notification.bulkCreate(rows, { transaction })
}
