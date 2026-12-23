import * as notificationService from '../services/notification.service.js' 

import { ok, noContent } from '../utils/respond.js' 

 

export async function listNotifications(req, res) { 

  ok(res, await notificationService.listNotifications(req.user, req.valid.query)) 

} 

 

export async function markAsRead(req, res) { 

  ok(res, await notificationService.markAsRead(req.user, req.valid.params.id)) 

} 

 

export async function markAllAsRead(req, res) { 

  await notificationService.markAllAsRead(req.user) 

  noContent(res) 

} 

 

export async function deleteNotification(req, res) { 

  await notificationService.deleteNotification(req.user, req.valid.params.id) 

  noContent(res) 

} 