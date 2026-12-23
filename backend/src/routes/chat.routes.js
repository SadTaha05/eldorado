import { Router } from 'express'
import * as controller from '../controllers/chat.controller.js'
import { validate } from '../middleware/validate.js'
import { requireApproved, requireAuth } from '../middleware/auth.js'
import { idParam } from '../utils/textRules.js'
import { listMessagesSchema, messageSchema, startSchema } from '../validators/chat.validator.js'


const router = Router()
const tradersOnly = [requireAuth, requireApproved]
const withId = validate(idParam, 'params')


router.post('/conversations', tradersOnly, validate(startSchema), controller.startConversation)
router.get('/conversations', tradersOnly, controller.listConversations)
router.get('/conversations/:id', tradersOnly, withId, controller.getConversation)
router.get('/conversations/:id/messages', tradersOnly, withId, validate(listMessagesSchema, 'query'), controller.listMessages)
router.post('/conversations/:id/messages', tradersOnly, withId, validate(messageSchema), controller.sendMessage)
router.put('/conversations/:id/read', tradersOnly, withId, controller.markAsRead)


export default router
