import { Router } from 'express'
import * as controller from '../controllers/adminItem.controller.js'
import { validate } from '../middleware/validate.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { idParam } from '../utils/textRules.js'
import { listAllItemsSchema, moderateItemSchema, listActionsSchema } from '../validators/adminItem.validator.js'

const router = Router()
const adminOnly = [requireAuth, requireRole('admin')]

router.get('/admin/items', adminOnly, validate(listAllItemsSchema, 'query'), controller.listAllItems)
router.put('/admin/items/:id', adminOnly, validate(idParam, 'params'), validate(moderateItemSchema), controller.moderateItem)
router.get('/admin/actions', adminOnly, validate(listActionsSchema, 'query'), controller.listActions)

export default router
