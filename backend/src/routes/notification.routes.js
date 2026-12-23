import { Router } from 'express' 

import * as controller from '../controllers/notification.controller.js' 

import { validate } from '../middleware/validate.js' 

import { requireAuth } from '../middleware/auth.js' 

import { idParam } from '../utils/textRules.js' 

import { listNotificationsSchema } from '../validators/notification.validator.js' 

 

const router = Router() 

const withId = validate(idParam, 'params') 

 

// Users who still wait for the approval can also read their notifications. 

router.get('/notifications', requireAuth, validate(listNotificationsSchema, 'query'), controller.listNotifications) 

router.put('/notifications/read-all', requireAuth, controller.markAllAsRead) 

router.put('/notifications/:id/read', requireAuth, withId, controller.markAsRead) 

router.delete('/notifications/:id', requireAuth, withId, controller.deleteNotification) 

 

export default router