import { Router } from 'express'
import * as controller from '../controllers/adminUser.controller.js'
import { validate } from '../middleware/validate.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { idParam } from '../utils/textRules.js'
import { listUsersSchema, updateUserSchema } from '../validators/adminUser.validator.js'

const router = Router()
const adminOnly = [requireAuth, requireRole('admin')]

router.get('/admin/users', adminOnly, validate(listUsersSchema, 'query'), controller.listUsers)
router.get('/admin/users/:id', adminOnly, validate(idParam, 'params'), controller.getUser)
router.put('/admin/users/:id', adminOnly, validate(idParam, 'params'), validate(updateUserSchema), controller.updateUser)

export default router
