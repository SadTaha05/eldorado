// Business rules for reading notifications. Other modules write them with notify.service.js 

import { db } from '../models/index.js' 

import { ApiError } from '../utils/ApiError.js' 

 

const toJson = ({ id, type, content, linkPath, isRead, createdAt }) => ({ id, type, content, linkPath, isRead, createdAt }) 

 

export async function listNotifications(user, { page, pageSize }) { 

  const [{ rows, count }, unreadCount] = await Promise.all([ 

    db.Notification.findAndCountAll({ 

      where: { userId: user.id }, 

      order: [['id', 'DESC']], 

      limit: pageSize, 

      offset: (page - 1) * pageSize, 

    }), 

    db.Notification.count({ where: { userId: user.id, isRead: false } }), 

  ]) 

  return { items: rows.map(toJson), total: count, page, pageSize, unreadCount } 

} 

 

async function findOwn(user, id) { 

  const notification = await db.Notification.findByPk(id) 

  if (!notification) throw ApiError.notFound('This notification does not exist.', 40409) 

  if (notification.userId !== user.id) throw ApiError.forbidden() 

  return notification 

} 

 

export async function markAsRead(user, id) { 

  const notification = await findOwn(user, id) 

  return toJson(await notification.update({ isRead: true })) 

} 

 

export async function markAllAsRead(user) { 

  await db.Notification.update({ isRead: true }, { where: { userId: user.id, isRead: false } }) 

} 

 

export async function deleteNotification(user, id) { 

  const notification = await findOwn(user, id) 

  await notification.destroy() 

}